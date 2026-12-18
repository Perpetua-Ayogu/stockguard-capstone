
from .products import products_bp
from .sales import sales_bp
from .dashboard import dashboard_bp
from .search import search_bp
from .user import auth_bp
from .reports import reports_bp


def register_blueprints(app):
    app.register_blueprint(products_bp)
    app.register_blueprint(sales_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(search_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(reports_bp)

    return app
