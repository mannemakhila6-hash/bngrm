"""
Seed script to initialize and populate the portfolio database with default content.
"""
from datetime import datetime
from app import create_app
from models import db, Profile, Project, Skill, Experience, ContactMessage

def seed_database():
    app = create_app()
    with app.app_context():
        # Create all tables
        db.create_all()
        print("Tables verified/created.")

        # Seed Profile if empty
        if not Profile.query.first():
            profile = Profile(
                name="Akhila M",
                title="Full-Stack Developer & Software Engineer",
                tagline="Crafting responsive web experiences, robust REST APIs, and scalable database architectures.",
                bio="I'm a passionate full-stack engineer focused on creating fast, accessible, and user-centric digital products. Experienced in modern JavaScript, Python, relational & NoSQL databases, and cloud deployments.",
                about="Hello! I'm Akhila, a software engineer with a deep passion for building full-stack web applications and solving real-world challenges. My journey spans architecting scalable backends, designing intuitive frontends, and optimizing database performance. I thrive in collaborative environments and am constantly exploring the latest technologies to deliver clean, maintainable, and high-impact solutions.",
                email="akhila.dev@example.com",
                phone="+91 98765 43210",
                location="Hyderabad, India",
                github_url="https://github.com",
                linkedin_url="https://linkedin.com",
                twitter_url="https://x.com",
                resume_url="#",
                avatar_url="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80"
            )
            db.session.add(profile)
            print("Profile seeded.")

        # Seed Projects if empty
        if Project.query.count() == 0:
            sample_projects = [
                Project(
                    title="CloudStore E-Commerce Platform",
                    slug="cloudstore-ecommerce",
                    short_description="Full-stack e-commerce engine with real-time inventory, secure Stripe checkout, and admin analytics.",
                    full_description="CloudStore is a comprehensive e-commerce platform built with modern architecture. Features include product catalog with dynamic multi-attribute filtering, customer shopping cart, real-time inventory tracking, secure Stripe payment gateway integration, order tracking dashboard, and an administrative panel for product management and sales analytics.",
                    category="Full Stack",
                    tags="Python, Flask, PostgreSQL, React, Stripe API, Docker",
                    image_url="https://images.unsplash.com/photo-1557821552-17105176677c?auto=format&fit=crop&w=900&q=80",
                    live_url="https://cloudstore-demo.example.com",
                    github_url="https://github.com/example/cloudstore-ecommerce",
                    featured=True,
                    sort_order=1
                ),
                Project(
                    title="DevPulse - Task & Team Workflow Tracker",
                    slug="devpulse-task-tracker",
                    short_description="Real-time collaborative project management tool featuring Kanban boards, sprint metrics, and automated reminders.",
                    full_description="DevPulse empowers engineering teams to plan sprints, track task dependencies, and visualize sprint velocity. Built with real-time WebSockets for instant collaboration, interactive drag-and-drop Kanban boards, team role-based access control (RBAC), and automated email notifications.",
                    category="Full Stack",
                    tags="Node.js, Express, MongoDB, JavaScript, TailwindCSS, Socket.io",
                    image_url="https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=900&q=80",
                    live_url="https://devpulse-demo.example.com",
                    github_url="https://github.com/example/devpulse-tracker",
                    featured=True,
                    sort_order=2
                ),
                Project(
                    title="Sentix - AI Customer Sentiment Analyzer",
                    slug="sentix-sentiment-analyzer",
                    short_description="NLP-powered microservice that evaluates customer feedback and product reviews with actionable insights.",
                    full_description="Sentix is an intelligent microservice that consumes customer reviews from social feeds and support tickets, performs sentiment classification and entity extraction using pre-trained NLP models, and generates live trend analysis reports via an interactive REST API.",
                    category="AI & Data",
                    tags="Python, FastAPI, PyTorch, HuggingFace, PostgreSQL, Chart.js",
                    image_url="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80",
                    live_url="https://sentix-ai.example.com",
                    github_url="https://github.com/example/sentix-analyzer",
                    featured=True,
                    sort_order=3
                ),
                Project(
                    title="StreamSync - Real-time Media Platform",
                    slug="streamsync-media",
                    short_description="High-throughput media streaming and content distribution backend with CDN caching and transcoding.",
                    full_description="StreamSync is a scalable backend service engineered for handling high-concurrency video uploads and adaptive bitrate streaming (HLS). Utilizes asynchronous job queues (Celery/Redis), S3 storage, and robust error logging to ensure 99.9% uptime.",
                    category="Backend",
                    tags="Python, Django, Redis, Celery, AWS S3, PostgreSQL",
                    image_url="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=900&q=80",
                    live_url="https://streamsync.example.com",
                    github_url="https://github.com/example/streamsync-backend",
                    featured=False,
                    sort_order=4
                ),
                Project(
                    title="Aura UI - Modern Design System & Component Library",
                    slug="aura-design-system",
                    short_description="Accessible, themeable component library built for developer velocity with 40+ atomic components.",
                    full_description="Aura UI is a lightweight, accessible UI component kit providing accessible primitives, micro-animations, customizable CSS token systems, dark/light themes, and full keyboard navigation compliance (WAI-ARIA).",
                    category="Frontend",
                    tags="JavaScript, CSS3, HTML5, Storybook, Webpack",
                    image_url="https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=900&q=80",
                    live_url="https://aura-ui.example.com",
                    github_url="https://github.com/example/aura-ui-system",
                    featured=False,
                    sort_order=5
                ),
                Project(
                    title="SecureVault - Cryptographic Key & Secrets Manager",
                    slug="securevault-secrets-manager",
                    short_description="Zero-knowledge encrypted credential repository with audit logging and automated rotation.",
                    full_description="SecureVault provides developers and security teams with end-to-end encrypted storage for API keys, database credentials, and certificates. Includes strict role-based access control, cryptographic key rotation policies, and immutable audit logs.",
                    category="Backend",
                    tags="Flask, SQLite, Cryptography, REST API, PyTest",
                    image_url="https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=900&q=80",
                    live_url="https://securevault.example.com",
                    github_url="https://github.com/example/securevault-manager",
                    featured=False,
                    sort_order=6
                )
            ]
            for p in sample_projects:
                db.session.add(p)
            print(f"Added {len(sample_projects)} sample projects.")

        # Seed Skills if empty
        if Skill.query.count() == 0:
            skills = [
                # Frontend
                Skill(name="HTML5 & Semantic Markup", category="Frontend", proficiency=95, icon="fab fa-html5", sort_order=1),
                Skill(name="CSS3 & Responsive Design", category="Frontend", proficiency=92, icon="fab fa-css3-alt", sort_order=2),
                Skill(name="JavaScript (ES6+)", category="Frontend", proficiency=90, icon="fab fa-js-square", sort_order=3),
                Skill(name="React.js", category="Frontend", proficiency=85, icon="fab fa-react", sort_order=4),
                Skill(name="Tailwind CSS & UI Systems", category="Frontend", proficiency=88, icon="fas fa-palette", sort_order=5),
                
                # Backend
                Skill(name="Python", category="Backend", proficiency=92, icon="fab fa-python", sort_order=1),
                Skill(name="Flask & REST APIs", category="Backend", proficiency=90, icon="fas fa-server", sort_order=2),
                Skill(name="Django", category="Backend", proficiency=82, icon="fas fa-cubes", sort_order=3),
                Skill(name="Node.js & Express", category="Backend", proficiency=84, icon="fab fa-node-js", sort_order=4),

                # Database
                Skill(name="PostgreSQL", category="Database", proficiency=88, icon="fas fa-database", sort_order=1),
                Skill(name="MySQL", category="Database", proficiency=86, icon="fas fa-table", sort_order=2),
                Skill(name="SQLite", category="Database", proficiency=94, icon="fas fa-file-invoice", sort_order=3),
                Skill(name="MongoDB", category="Database", proficiency=80, icon="fas fa-leaf", sort_order=4),
                Skill(name="SQLAlchemy ORM", category="Database", proficiency=90, icon="fas fa-plug", sort_order=5),

                # Cloud & DevOps / Tools
                Skill(name="Git & GitHub", category="Tools & DevOps", proficiency=92, icon="fab fa-github", sort_order=1),
                Skill(name="Docker & Containers", category="Tools & DevOps", proficiency=80, icon="fab fa-docker", sort_order=2),
                Skill(name="Cloud Hosting (Vercel, Render, Heroku)", category="Tools & DevOps", proficiency=88, icon="fas fa-cloud", sort_order=3),
                Skill(name="CI/CD & Testing (PyTest)", category="Tools & DevOps", proficiency=84, icon="fas fa-vial", sort_order=4)
            ]
            for s in skills:
                db.session.add(s)
            print(f"Added {len(skills)} skills.")

        # Seed Experience / Education if empty
        if Experience.query.count() == 0:
            timeline = [
                Experience(
                    title="Full-Stack Software Engineer",
                    organization="Tech Innovations & Labs",
                    location="Hyderabad, India",
                    period="2024 - Present",
                    description="Engineered and maintained full-stack web applications, architected RESTful APIs with Python/Flask and PostgreSQL, and enhanced frontend client performance by 35%.",
                    type="experience",
                    sort_order=1
                ),
                Experience(
                    title="Frontend Developer Intern",
                    organization="Digital Solutions Inc.",
                    location="Remote",
                    period="2023 - 2024",
                    description="Collaborated with UI/UX designers to implement responsive single-page web applications with modern HTML5, CSS3, JavaScript, and dynamic API integrations.",
                    type="experience",
                    sort_order=2
                ),
                Experience(
                    title="Bachelor of Technology in Computer Science",
                    organization="Jawaharlal Nehru Technological University",
                    location="Hyderabad, India",
                    period="2020 - 2024",
                    description="Core coursework: Data Structures & Algorithms, Database Management Systems, Object-Oriented Programming, Operating Systems, Web Technologies, and Cloud Computing.",
                    type="education",
                    sort_order=3
                )
            ]
            for t in timeline:
                db.session.add(t)
            print(f"Added {len(timeline)} timeline milestones.")

        db.session.commit()
        print("Database seeding completed successfully!")

if __name__ == '__main__':
    seed_database()
