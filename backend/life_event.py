from pydantic import BaseModel


class LifeEvent(BaseModel):
    age: int
    event: str
