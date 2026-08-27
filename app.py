import os
from flask import Flask, render_template, send_from_directory, jsonify
from flask_cors import CORS
from config import config_by_name
from models import db, Profile, Project, Skill, Experience

def create_app(config_name=None):
    """Application factory for Flask portfolio app."""
    if config_name is None:
        config_name = os.environ.get('FLASK_ENV', 'development')

    app = Flask(__name__, 
                static_folder='static',
                template_folder='templates')
    
    # Load configuration
    app.config.from_object(config_by_name.get(config_name, config_by_name['default']))

    # Initialize extensions
    db.init_app(app)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # Register Blueprints
    from routes.api import api_bp
    from routes.admin import admin_bp
    app.register_blueprint(api_bp)
    app.register_blueprint(admin_bp)

    # Main Application Views
    @app.route('/')
    def index():
        """Render the main portfolio single page application."""
        return render_template('index.html')

    @app.route('/admin')
    def admin():
        """Render the admin dashboard interface."""
        return render_template('admin.html')

    @app.route('/robots.txt')
    def robots():
        return send_from_directory(app.static_folder, 'robots.txt')

    # Error handlers
    @app.errorhandler(404)
    def not_found(e):
        return render_template('index.html'), 200  # SPA fallback

    @app.errorhandler(500)
    def server_error(e):
        return jsonify({'error': 'Internal server error'}), 500

    # Auto-initialize database tables in dev or when needed
    with app.app_context():
        try:
            db.create_all()
        except Exception as e:
            app.logger.error(f"Error initializing database: {e}")

    return app

# WSGI Application Entry Point
app = create_app(os.environ.get('FLASK_ENV', 'development'))

if __name__ == '__main__':
    # Auto-run seeder if database is empty on direct run
    with app.app_context():
        if Project.query.count() == 0:
            print("Database is empty. Running seeder...")
            from seed import seed_database
            seed_database()

    port = int(os.environ.get('PORT', 5000))
    print(f"Personal Portfolio running at http://127.0.0.1:{port}")
    app.run(host='0.0.0.0', port=port, debug=True)
