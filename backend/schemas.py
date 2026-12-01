from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field


# =========================================================================
# AUTH & USER SCHEMAS
# =========================================================================
class UserRegister(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    phone: str = Field(default="", max_length=20)
    password: str = Field(..., min_length=6)
    role: Literal["user", "seller"] = "user"
    street_address: str = Field(default="", max_length=255)
    city: str = Field(default="", max_length=100)
    state: str = Field(default="", max_length=100)
    pincode: str = Field(default="", max_length=15)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    full_name: str
    email: str
    phone: str
    role: str
    store_name: Optional[str] = None
    is_active: bool
    created_at: datetime
    default_address: Optional[dict] = None
    model_config = ConfigDict(from_attributes=True)


class AdminUserCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    phone: str = Field(default="", max_length=20)
    password: str = Field(..., min_length=6)
    role: Literal["user", "seller", "admin"] = "user"
    store_name: Optional[str] = None
    is_active: bool = True


class AdminUserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    role: Optional[Literal["user", "seller", "admin"]] = None
    store_name: Optional[str] = None
    is_active: Optional[bool] = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    user: UserOut


class UserRoleUpdate(BaseModel):
    role: Literal["user", "seller", "admin"]


# =========================================================================
# CATEGORY & PRODUCT SCHEMAS
# =========================================================================
class CategoryOut(BaseModel):
    id: int
    name: str
    slug: str
    description: str
    image_url: str
    model_config = ConfigDict(from_attributes=True)


class ProductCreate(BaseModel):
    category_id: int
    name: str = Field(..., min_length=2, max_length=160)
    description: str = ""
    price: float = Field(..., gt=0)
    discount_price: float = Field(..., gt=0)
    stock: int = Field(default=0, ge=0)
    unit: str = "kg"
    image_main: str = "assets/images/products/1.jpg"
    image_back: str = "assets/images/products/1_back.jpg"
    image_use: str = "assets/images/products/1_use.jpg"


class ProductUpdate(BaseModel):
    category_id: Optional[int] = None
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = Field(default=None, gt=0)
    discount_price: Optional[float] = Field(default=None, gt=0)
    stock: Optional[int] = Field(default=None, ge=0)
    unit: Optional[str] = None
    image_main: Optional[str] = None
    image_back: Optional[str] = None
    image_use: Optional[str] = None
    is_approved: Optional[bool] = None


class ProductOut(BaseModel):
    id: int
    seller_id: int
    seller_name: Optional[str] = None
    category_id: int
    category_name: Optional[str] = None
    name: str
    slug: str
    description: str
    price: float
    discount_price: float
    stock: int
    unit: str
    image_main: str
    image_back: str
    image_use: str
    is_approved: bool
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class ProductApproveUpdate(BaseModel):
    is_approved: bool


# =========================================================================
# CART & WISHLIST SCHEMAS
# =========================================================================
class CartAdd(BaseModel):
    product_id: int
    quantity: int = Field(default=1, ge=1)


class CartUpdate(BaseModel):
    quantity: int = Field(..., ge=1)


class CartItemOut(BaseModel):
    id: int
    product_id: int
    quantity: int
    product_name: str
    price: float
    discount_price: float
    unit: str
    image_main: str
    stock: int
    line_total: float


# =========================================================================
# CHECKOUT, ORDER & PAYMENT SCHEMAS
# =========================================================================
class AddressIn(BaseModel):
    full_name: str
    phone: str
    street_address: str
    city: str
    state: str
    pincode: str


class CheckoutRequest(BaseModel):
    address: AddressIn


class PaymentProcessRequest(BaseModel):
    order_id: int
    payment_method: Literal["UPI", "Card", "NetBanking", "COD"]
    transaction_id: Optional[str] = None


class OrderStatusUpdate(BaseModel):
    order_status: Literal["Pending", "Confirmed", "Packed", "Shipped", "Delivered", "Cancelled"]


class OrderItemOut(BaseModel):
    id: int
    product_id: int
    product_name: Optional[str] = None
    quantity: int
    unit_price: float
    subtotal: float
    model_config = ConfigDict(from_attributes=True)


class OrderOut(BaseModel):
    id: int
    order_number: str
    user_id: int
    subtotal: float
    shipping_fee: float
    total_amount: float
    order_status: str
    created_at: datetime
    items: list[OrderItemOut] = []
    model_config = ConfigDict(from_attributes=True)


# =========================================================================
# CONTACT MESSAGE SCHEMA
# =========================================================================
class ContactCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    subject: str = Field(..., min_length=2, max_length=200)
    message: str = Field(..., min_length=5)
