
class InventoryService:
    """Business logic for validating and changing product stock."""

    @staticmethod
    def validate_quantity(quantity):
        if (
            not isinstance(quantity, int)
            or isinstance(quantity, bool)
            or quantity <= 0
        ):
            raise ValueError(
                "Quantity must be a positive whole number."
            )

        return True

    @staticmethod
    def check_stock(product, quantity):
        InventoryService.validate_quantity(quantity)

        if product is None:
            raise ValueError("Product not found.")

        if product.is_archived:
            raise ValueError(
                "Cannot sell an archived product."
            )

        if product.quantity < quantity:
            raise ValueError(
                f"Insufficient stock. Only "
                f"{product.quantity} units available."
            )

        return True

    @staticmethod
    def decrease_stock(product, quantity):
        InventoryService.check_stock(
            product,
            quantity
        )

        product.quantity -= quantity

        return product

    @staticmethod
    def increase_stock(product, quantity):
        InventoryService.validate_quantity(quantity)

        if product is None:
            raise ValueError("Product not found.")

        product.quantity += quantity

        return product

    @staticmethod
    def adjust_stock(product, new_quantity):
        if product is None:
            raise ValueError("Product not found.")

        if (
            not isinstance(new_quantity, int)
            or isinstance(new_quantity, bool)
            or new_quantity < 0
        ):
            raise ValueError(
                "Stock must be a non-negative whole number."
            )

        product.quantity = new_quantity

        return product

    @staticmethod
    def is_low_stock(product):
        if product is None:
            raise ValueError("Product not found.")

        return (
            not product.is_archived
            and product.quantity <= product.low_stock_threshold
        )
