from datetime import datetime
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

class Profile(db.Model):
    """Personal profile and portfolio configuration."""
    __tablename__ = 'profiles'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, default="Akhila M")
    title = db.Column(db.String(150), nullable=False, default="Full-Stack Software Engineer")
    tagline = db.Column(db.String(255), default="Building scalable, high-performance web applications and delightful digital experiences.")
    bio = db.Column(db.Text, default="Passionate Full-Stack Developer with expertise in modern web technologies, scalable backend architectures, and intuitive user interfaces.")
    about = db.Column(db.Text, default="I am an engineer who loves transforming complex problems into elegant, maintainable code. With experience across frontend, backend, and cloud databases, I strive to build software that is robust, accessible, and fast.")
    email = db.Column(db.String(120), default="akhila.dev@example.com")
    phone = db.Column(db.String(50), default="+91 98765 43210")
    location = db.Column(db.String(100), default="Hyderabad, India")
    github_url = db.Column(db.String(255), default="https://github.com")
    linkedin_url = db.Column(db.String(255), default="https://linkedin.com")
    twitter_url = db.Column(db.String(255), default="https://x.com")
    resume_url = db.Column(db.String(255), default="#")
    avatar_url = db.Column(db.String(255), default="")
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'title': self.title,
            'tagline': self.tagline,
            'bio': self.bio,
            'about': self.about,
            'email': self.email,
            'phone': self.phone,
            'location': self.location,
            'github_url': self.github_url,
            'linkedin_url': self.linkedin_url,
            'twitter_url': self.twitter_url,
            'resume_url': self.resume_url,
            'avatar_url': self.avatar_url,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }


class Project(db.Model):
    """Portfolio Projects."""
    __tablename__ = 'projects'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(150), nullable=False)
    slug = db.Column(db.String(150), unique=True, nullable=False)
    short_description = db.Column(db.String(255), nullable=False)
    full_description = db.Column(db.Text, nullable=False)
    category = db.Column(db.String(50), nullable=False, default="Full Stack")  # Full Stack, Frontend, Backend, AI / Data, Mobile
    tags = db.Column(db.String(255), nullable=False)  # Comma-separated list e.g. "React, Node.js, PostgreSQL"
    image_url = db.Column(db.String(255), default="")
    live_url = db.Column(db.String(255), default="")
    github_url = db.Column(db.String(255), default="")
    featured = db.Column(db.Boolean, default=False)
    sort_order = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'slug': self.slug,
            'short_description': self.short_description,
            'full_description': self.full_description,
            'category': self.category,
            'tags': [t.strip() for t in self.tags.split(',') if t.strip()] if self.tags else [],
            'tags_raw': self.tags,
            'image_url': self.image_url,
            'live_url': self.live_url,
            'github_url': self.github_url,
            'featured': self.featured,
            'sort_order': self.sort_order,
            'created_at': self.created_at.strftime('%Y-%m-%d') if self.created_at else None
        }


class Skill(db.Model):
    """Technical Skills."""
    __tablename__ = 'skills'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False)
    category = db.Column(db.String(50), nullable=False)  # Frontend, Backend, Database, Cloud & DevOps, Tools
    proficiency = db.Column(db.Integer, default=85)  # 0 to 100
    icon = db.Column(db.String(80), default="fas fa-code")
    sort_order = db.Column(db.Integer, default=0)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'category': self.category,
            'proficiency': self.proficiency,
            'icon': self.icon,
            'sort_order': self.sort_order
        }


class Experience(db.Model):
    """Experience and Education entries."""
    __tablename__ = 'experiences'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(120), nullable=False)  # Role or Degree
    organization = db.Column(db.String(120), nullable=False)  # Company or University
    location = db.Column(db.String(100), default="")
    period = db.Column(db.String(60), nullable=False)  # e.g., "2023 - Present"
    description = db.Column(db.Text, nullable=False)
    type = db.Column(db.String(20), default="experience")  # 'experience' or 'education'
    sort_order = db.Column(db.Integer, default=0)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'organization': self.organization,
            'location': self.location,
            'period': self.period,
            'description': self.description,
            'type': self.type,
            'sort_order': self.sort_order
        }


class ContactMessage(db.Model):
    """User inquiries sent through the contact form."""
    __tablename__ = 'contact_messages'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), nullable=False)
    subject = db.Column(db.String(200), default="Portfolio Inquiry")
    message = db.Column(db.Text, nullable=False)
    is_read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'subject': self.subject,
            'message': self.message,
            'is_read': self.is_read,
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S') if self.created_at else None
        }
