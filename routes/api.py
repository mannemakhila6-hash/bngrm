import re
from datetime import datetime
from flask import Blueprint, jsonify, request, current_app
from models import db, Profile, Project, Skill, Experience, ContactMessage

api_bp = Blueprint('api', __name__, url_prefix='/api')

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

@api_bp.route('/health', methods=['GET'])
def health():
    """Health check endpoint to verify API and DB connectivity."""
    db_status = "connected"
    try:
        db.session.execute(db.select(1))
    except Exception as e:
        db_status = f"error: {str(e)}"
    
    return jsonify({
        'status': 'healthy' if db_status == 'connected' else 'degraded',
        'database': db_status,
        'timestamp': datetime.utcnow().isoformat()
    }), 200


@api_bp.route('/profile', methods=['GET'])
def get_profile():
    """Fetch personal profile details."""
    profile = Profile.query.first()
    if not profile:
        return jsonify({'error': 'Profile not configured'}), 404
    return jsonify(profile.to_dict()), 200


@api_bp.route('/projects', methods=['GET'])
def get_projects():
    """
    Fetch all projects with optional filtering:
    - ?category=Full Stack
    - ?featured=true
    - ?search=react
    """
    category = request.args.get('category')
    featured = request.args.get('featured')
    search = request.args.get('search')

    query = Project.query

    if category and category.lower() != 'all':
        query = query.filter(Project.category.ilike(f"%{category}%"))

    if featured is not None:
        is_featured = featured.lower() in ['true', '1', 'yes']
        query = query.filter(Project.featured == is_featured)

    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (Project.title.ilike(search_term)) |
            (Project.short_description.ilike(search_term)) |
            (Project.tags.ilike(search_term))
        )

    projects = query.order_by(Project.sort_order.asc(), Project.created_at.desc()).all()
    return jsonify([p.to_dict() for p in projects]), 200


@api_bp.route('/projects/<identifier>', methods=['GET'])
def get_project(identifier):
    """Fetch a single project by ID or Slug."""
    if identifier.isdigit():
        project = Project.query.get(int(identifier))
    else:
        project = Project.query.filter_by(slug=identifier).first()

    if not project:
        return jsonify({'error': 'Project not found'}), 404

    return jsonify(project.to_dict()), 200


@api_bp.route('/skills', methods=['GET'])
def get_skills():
    """Fetch skills grouped by category."""
    skills = Skill.query.order_by(Skill.category.asc(), Skill.sort_order.asc()).all()
    
    # Group skills by category for frontend ease
    grouped = {}
    for skill in skills:
        cat = skill.category
        if cat not in grouped:
            grouped[cat] = []
        grouped[cat].append(skill.to_dict())

    return jsonify({
        'categories': grouped,
        'all': [s.to_dict() for s in skills]
    }), 200


@api_bp.route('/timeline', methods=['GET'])
def get_timeline():
    """Fetch career experience and education timeline."""
    type_filter = request.args.get('type')
    query = Experience.query

    if type_filter:
        query = query.filter(Experience.type == type_filter)

    timeline_items = query.order_by(Experience.sort_order.asc()).all()
    
    experience = [item.to_dict() for item in timeline_items if item.type == 'experience']
    education = [item.to_dict() for item in timeline_items if item.type == 'education']

    return jsonify({
        'all': [item.to_dict() for item in timeline_items],
        'experience': experience,
        'education': education
    }), 200


@api_bp.route('/stats', methods=['GET'])
def get_stats():
    """Fetch portfolio metrics (project count, skill count, messages, etc.)."""
    total_projects = Project.query.count()
    total_skills = Skill.query.count()
    total_exp = Experience.query.filter_by(type='experience').count()
    
    return jsonify({
        'projects_count': total_projects,
        'skills_count': total_skills,
        'experience_count': total_exp,
        'years_experience': '3+'
    }), 200


@api_bp.route('/contact', methods=['POST'])
def submit_contact():
    """
    Handle contact form submissions.
    Saves message to DB and returns confirmation.
    """
    data = request.get_json(silent=True)
    if not data:
        return jsonify({'error': 'Invalid request: JSON body required'}), 400

    name = data.get('name', '').strip()
    email = data.get('email', '').strip()
    subject = data.get('subject', '').strip() or 'Portfolio Inquiry'
    message = data.get('message', '').strip()

    # Validation
    errors = {}
    if not name:
        errors['name'] = 'Name is required.'
    elif len(name) < 2:
        errors['name'] = 'Name must be at least 2 characters.'

    if not email:
        errors['email'] = 'Email is required.'
    elif not EMAIL_REGEX.match(email):
        errors['email'] = 'Please enter a valid email address.'

    if not message:
        errors['message'] = 'Message is required.'
    elif len(message) < 10:
        errors['message'] = 'Message must be at least 10 characters long.'

    if errors:
        return jsonify({'error': 'Validation failed', 'details': errors}), 422

    try:
        new_msg = ContactMessage(
            name=name,
            email=email,
            subject=subject,
            message=message,
            is_read=False
        )
        db.session.add(new_msg)
        db.session.commit()

        return jsonify({
            'success': True,
            'message': 'Thank you! Your message has been received successfully.',
            'data': new_msg.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to save message. Please try again later.', 'details': str(e)}), 500
