from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from backend.auth import create_access_token, get_current_user, hash_password, verify_password
from backend.database import get_db
from backend.models import Address, User
from backend.schemas import TokenResponse, UserLogin, UserOut, UserRegister

router = APIRouter(prefix="/api/auth", tags=["Auth"])


async def _user_with_address(user: User, db: AsyncSession) -> UserOut:
    addr = await db.scalar(
        select(Address).where(Address.user_id == user.id).order_by(Address.is_default.desc(), Address.id.desc())
    )
    out = UserOut.model_validate(user)
    if addr:
        out.default_address = {
            "full_name": addr.full_name,
            "phone": addr.phone,
            "street_address": addr.street_address,
            "city": addr.city,
            "state": addr.state,
            "pincode": addr.pincode,
        }
    return out


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(payload: UserRegister, db: AsyncSession = Depends(get_db)):
    email_norm = payload.email.lower().strip()
    phone_norm = payload.phone.strip()

    existing_email = await db.scalar(select(User).where(User.email == email_norm))
    existing_phone = await db.scalar(select(User).where(User.phone == phone_norm)) if phone_norm else None

    if existing_email and existing_phone:
        raise HTTPException(status_code=400, detail="Both email and mobile number are already registered")
    if existing_email:
        raise HTTPException(status_code=400, detail="This email is already registered")
    if existing_phone:
        raise HTTPException(status_code=400, detail="This mobile number is already registered")

    user = User(
        full_name=payload.full_name.strip(),
        email=email_norm,
        phone=phone_norm,
        hashed_password=hash_password(payload.password),
        role=payload.role,
        is_active=True,
    )
    db.add(user)
    await db.flush()

    if payload.street_address.strip():
        db.add(
            Address(
                user_id=user.id,
                full_name=user.full_name,
                phone=user.phone or "9876543210",
                street_address=payload.street_address.strip(),
                city=payload.city.strip(),
                state=payload.state.strip(),
                pincode=payload.pincode.strip(),
                is_default=True,
            )
        )

    await db.commit()
    await db.refresh(user)

    token = create_access_token({"sub": str(user.id), "role": user.role})
    return TokenResponse(access_token=token, role=user.role, user=await _user_with_address(user, db))


@router.post("/login", response_model=TokenResponse)
async def login(payload: UserLogin, db: AsyncSession = Depends(get_db)):
    user = await db.scalar(select(User).where(User.email == payload.email.lower()))
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account is deactivated")

    token = create_access_token({"sub": str(user.id), "role": user.role})
    return TokenResponse(access_token=token, role=user.role, user=await _user_with_address(user, db))


@router.get("/me", response_model=UserOut)
async def get_me(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await _user_with_address(current_user, db)
