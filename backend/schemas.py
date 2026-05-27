from pydantic import BaseModel, Field
from typing import List

class StyleRecommendation(BaseModel):
    name: str = Field(..., description="Name of the recommended style")
    justification: str = Field(..., description="Detailed explanation of why this style suits the detected face shape")
    keyword: str = Field(..., description="Predictable slug keyword for the style (e.g., 'classic-undercut', 'corporate-beard', 'aviator-glasses')")

class VirtualStyleStudioResult(BaseModel):
    detected_shape: str = Field(..., description="The detected face shape (e.g., Oval, Round, Square, Heart, Diamond, Oblong)")
    confidence: float = Field(..., description="Confidence score of the detection, ranging from 0.0 to 1.0")
    detailed_reasons: List[str] = Field(..., description="Detailed anatomical observations explaining the detected shape")
    hairstyles: List[StyleRecommendation] = Field(..., description="Exactly 5 hairstyle recommendations")
    beard_styles: List[StyleRecommendation] = Field(..., description="Exactly 5 beard style recommendations")
    frame_styles: List[StyleRecommendation] = Field(..., description="Exactly 5 frame style recommendations")

class Base64DetectRequest(BaseModel):
    image_base64: str = Field(..., description="Base64 encoded image string (can be a data URI like 'data:image/jpeg;base64,...' or raw base64 content)")
