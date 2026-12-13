from pydantic import BaseModel

from life_event import LifeEvent

class Person(BaseModel):
    name : str
    age : int
    income: int
    education : str
    occupation : str
    bio : str
    country : str
    health : int
    happiness : int
    knowledge : int
    relationship :int
    life_log : list[LifeEvent]
    
    

        