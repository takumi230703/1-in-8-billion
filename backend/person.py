from pydantic import BaseModel

class Person(BaseModel):
    name : str
    age : int
    country : str
    health : int
    happiness : int
    knowledge : int
    relationship :int
    
    

        