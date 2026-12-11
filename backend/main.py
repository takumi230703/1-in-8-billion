from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from person import Person
from user import LoginRequest, SignupRequest, TokenResponse, User
from auth import create_access_token, hash_password, users_db, verify_password

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/signup")
def signup(request: SignupRequest) -> TokenResponse:
    if request.email in users_db:
        raise HTTPException(status_code=400, detail="Email already registered")

    users_db[request.email] = User(
        email=request.email,
        hashed_password=hash_password(request.password),
    )
    return TokenResponse(access_token=create_access_token(request.email))


@app.post("/login")
def login(request: LoginRequest) -> TokenResponse:
    user = users_db.get(request.email)
    if user is None or not verify_password(request.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Incorrect email or password")

    return TokenResponse(access_token=create_access_token(user.email))


@app.get("/person")
def get_person() -> Person:
    return Person(
        name="Amara Diallo",
        age=27,
        country="Senegal",
        health=80,
        happiness=70,
        knowledge=60,
        relationship=75,
    )
