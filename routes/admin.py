from functools import wraps
from flask import Blueprint, jsonify, request, current_app
from models import db, Profile, Project, Skill, Experience, ContactMessage

admin_bp = Blueprint('admin', __name__, url_prefix='/api/admin')

def require_admin(f):
    """Decorator to protect administrative endpoints."""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        admin_key = current_app.config.get('ADMIN_KEY', 'portfolio-admin-secret-key')
        provided_key = request.headers.get('X-Admin-Key') or request.args.get('admin_key')
        
        # Also check Authorization header Bearer token
        auth_header = request.headers.get('Authorization')
        if auth_header and auth_header.startswith('Bearer '):
            provided_key = auth_header.split(' ', 1)[1]

        if not provided_key or provided_key != admin_key:
            return jsonify({'error': 'Unauthorized: Valid admin key is required'}), 401
        
        return f(*args, **kwargs)
    return decorated_function


@admin_bp.route('/verify', methods=['POST'])
def verify_admin():
    """Verify admin key."""
    data = request.get_json(silent=True) or {}
    key = data.get('admin_key') or request.headers.get('X-Admin-Key')
    expected_key = current_app.config.get('ADMIN_KEY', 'portfolio-admin-secret-key')
    
    if key == expected_key:
        return jsonify({'valid': True, 'message': 'Admin authenticated successfully'}), 200
    return jsonify({'valid': False, 'message': 'Invalid admin key'}), 401


# --- Contact Inquiries Management ---

@admin_bp.route('/messages', methods=['GET'])
@require_admin
def get_messages():
    """List all contact inquiries."""
    messages = ContactMessage.query.order_by(ContactMessage.created_at.desc()).all()
    unread_count = ContactMessage.query.filter_by(is_read=False).count()
    return jsonify({
        'total': len(messages),
        'unread_count': unread_count,
        'messages': [m.to_dict() for m in messages]
    }), 200


@admin_bp.route('/messages/<int:msg_id>', methods=['PATCH'])
@require_admin
def toggle_message_status(msg_id):
    """Toggle or set read status for a contact message."""
    message = ContactMessage.query.get(msg_id)
    if not message:
        return jsonify({'error': 'Message not found'}), 404
    
    data = request.get_json(silent=True) or {}
    if 'is_read' in data:
        message.is_read = bool(data['is_read'])
    else:
        message.is_read = not message.is_read
        
    db.session.commit()
    return jsonify({'success': True, 'message': message.to_dict()}), 200


@admin_bp.route('/messages/<int:msg_id>', methods=['DELETE'])
@require_admin
def delete_message(msg_id):
    """Delete a contact message."""
    message = ContactMessage.query.get(msg_id)
    if not message:
        return jsonify({'error': 'Message not found'}), 404
    
    db.session.delete(message)
    db.session.commit()
    return jsonify({'success': True, 'message': f'Message {msg_id} deleted successfully'}), 200


# --- Project Management ---

@admin_bp.route('/projects', methods=['POST'])
@require_admin
def create_project():
    """Create a new portfolio project."""
    data = request.get_json(silent=True)
    if not data:
        return jsonify({'error': 'Invalid JSON body'}), 400

    title = data.get('title', '').strip()
    if not title:
        return jsonify({'error': 'Project title is required'}), 422

    # Auto-generate slug if not provided
    slug = data.get('slug', '').strip().lower()
    if not slug:
        slug = "-".join(title.lower().split())

    # Check unique slug
    if Project.query.filter_by(slug=slug).first():
        slug = f"{slug}-{int(Project.query.count()) + 1}"

    new_project = Project(
        title=title,
        slug=slug,
        short_description=data.get('short_description', '').strip() or title,
        full_description=data.get('full_description', '').strip() or title,
        category=data.get('category', 'Full Stack').strip(),
        tags=data.get('tags', 'Python, Flask, JavaScript').strip(),
        image_url=data.get('image_url', '').strip(),
        live_url=data.get('live_url', '').strip(),
        github_url=data.get('github_url', '').strip(),
        featured=bool(data.get('featured', False)),
        sort_order=int(data.get('sort_order', 0))
    )

    db.session.add(new_project)
    db.session.commit()
    return jsonify({'success': True, 'project': new_project.to_dict()}), 201


@admin_bp.route('/projects/<int:project_id>', methods=['PUT'])
@require_admin
def update_project(project_id):
    """Update an existing project."""
    project = Project.query.get(project_id)
    if not project:
        return jsonify({'error': 'Project not found'}), 404

    data = request.get_json(silent=True) or {}
    if 'title' in data:
        project.title = data['title'].strip()
    if 'short_description' in data:
        project.short_description = data['short_description'].strip()
    if 'full_description' in data:
        project.full_description = data['full_description'].strip()
    if 'category' in data:
        project.category = data['category'].strip()
    if 'tags' in data:
        project.tags = data['tags'].strip()
    if 'image_url' in data:
        project.image_url = data['image_url'].strip()
    if 'live_url' in data:
        project.live_url = data['live_url'].strip()
    if 'github_url' in data:
        project.github_url = data['github_url'].strip()
    if 'featured' in data:
        project.featured = bool(data['featured'])
    if 'sort_order' in data:
        project.sort_order = int(data['sort_order'])

    db.session.commit()
    return jsonify({'success': True, 'project': project.to_dict()}), 200


@admin_bp.route('/projects/<int:project_id>', methods=['DELETE'])
@require_admin
def delete_project(project_id):
    """Delete a project."""
    project = Project.query.get(project_id)
    if not project:
        return jsonify({'error': 'Project not found'}), 404

    db.session.delete(project)
    db.session.commit()
    return jsonify({'success': True, 'message': f'Project {project_id} deleted'}), 200


# --- Skill Management ---

@admin_bp.route('/skills', methods=['POST'])
@require_admin
def create_skill():
    """Create a new skill."""
    data = request.get_json(silent=True) or {}
    name = data.get('name', '').strip()
    if not name:
        return jsonify({'error': 'Skill name is required'}), 422

    new_skill = Skill(
        name=name,
        category=data.get('category', 'Frontend').strip(),
        proficiency=int(data.get('proficiency', 80)),
        icon=data.get('icon', 'fas fa-code').strip(),
        sort_order=int(data.get('sort_order', 0))
    )
    db.session.add(new_skill)
    db.session.commit()
    return jsonify({'success': True, 'skill': new_skill.to_dict()}), 201


@admin_bp.route('/skills/<int:skill_id>', methods=['DELETE'])
@require_admin
def delete_skill(skill_id):
    """Delete a skill."""
    skill = Skill.query.get(skill_id)
    if not skill:
        return jsonify({'error': 'Skill not found'}), 404

    db.session.delete(skill)
    db.session.commit()
    return jsonify({'success': True, 'message': f'Skill {skill_id} deleted'}), 200


# --- Profile Management ---

@admin_bp.route('/profile', methods=['PUT'])
@require_admin
def update_profile():
    """Update profile information."""
    profile = Profile.query.first()
    if not profile:
        profile = Profile()
        db.session.add(profile)

    data = request.get_json(silent=True) or {}
    for key in ['name', 'title', 'tagline', 'bio', 'about', 'email', 'phone', 
                'location', 'github_url', 'linkedin_url', 'twitter_url', 'resume_url', 'avatar_url']:
        if key in data:
            setattr(profile, key, data[key])

    db.session.commit()
    return jsonify({'success': True, 'profile': profile.to_dict()}), 200
