from pydantic import BaseModel


class Country(BaseModel):
    name : str
    population : int
    average_income : int
    latitude : float
    longitude : float
    
    
    
