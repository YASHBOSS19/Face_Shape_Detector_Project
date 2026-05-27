import os
import re
import base64
import logging
from typing import Tuple
from google import genai
from google.genai import types

try:
    from schemas import VirtualStyleStudioResult
except ImportError:
    from backend.schemas import VirtualStyleStudioResult

logger = logging.getLogger(__name__)

class GeminiService:
    def __init__(self):
        # The client will automatically use GEMINI_API_KEY from environment.
        # We can also pass it explicitly if we want to ensure it is configured.
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            logger.warning("GEMINI_API_KEY environment variable is not set. The Gemini SDK call may fail.")
        self.client = genai.Client(api_key=api_key)
        self.model_name = "gemini-2.5-flash"

    def detect_face_shape(self, image_bytes: bytes, mime_type: str) -> VirtualStyleStudioResult:
        """
        Sends the image bytes to Gemini 2.5 Flash with a detailed system prompt 
        requesting a structured JSON output matching the VirtualStyleStudioResult schema.
        """
        # Validate that mime_type starts with image/
        if not mime_type or not mime_type.startswith("image/"):
            mime_type = "image/jpeg"

        image_part = types.Part.from_bytes(
            data=image_bytes,
            mime_type=mime_type
        )

        system_instruction = (
            "You are an elite, world-class facial analyst, professional hairstylist, and eyewear styling expert. "
            "Your objective is to analyze the face shape of the person in the provided image with high precision, "
            "and provide comprehensive, customized styling recommendations matching the VirtualStyleStudioResult schema.\n\n"
            "Anatomical Analysis Guidelines:\n"
            "1. Face Proportions: Evaluate the ratio of facial height to width.\n"
            "2. Width Relationships: Compare the width of the forehead, the cheekbones (widest part of the mid-face), "
            "and the jawline.\n"
            "3. Jaw/Chin Structure: Determine if the chin is pointed, rounded, square, flat, or has a dimple, and whether the jawline is sharp or soft.\n\n"
            "Face Shape Criteria:\n"
            "- Oval: Face length is about 1.5 times the width. Forehead is slightly wider than the jaw. Chin is gently rounded. Curves are soft and balanced.\n"
            "- Round: Face length and width are almost equal. Cheekbones are the widest part. Jaw and chin are soft, curved, and lacking sharp angles.\n"
            "- Square: Face length and width are almost equal. Forehead, cheekbones, and jaw are of similar width. The jaw is prominent, sharp, and angular.\n"
            "- Heart: Forehead and cheekbones are wide. The jawline narrows significantly down to a delicate, pointed chin.\n"
            "- Diamond: Face length is slightly longer than width. Cheekbones are high and clearly the widest part. Both forehead and jawline are narrow, tapering to a pointed chin.\n"
            "- Oblong (Rectangle): Face is noticeably longer than it is wide. Forehead, cheekbones, and jawline are of similar width, often accompanied by a strong, square jaw or long forehead.\n\n"
            "Instructions for Response Structure:\n"
            "- detected_shape: Must be one of the classic shapes: 'Oval', 'Round', 'Square', 'Heart', 'Diamond', 'Oblong'.\n"
            "- confidence: A float value between 0.0 and 1.0 expressing your confidence based on image quality, facial orientation, and alignment with the shape criteria.\n"
            "- detailed_reasons: Provide 3-5 specific anatomical observations about their forehead, cheekbones, jaw, chin, or proportions to justify your decision.\n"
            "- hairstyles: Provide EXACTLY 5 hairstyle recommendations. Each recommendation must contain 'name', 'justification' (detailed explanation of why this style suits their shape), and 'keyword' (which MUST be chosen from the listed hairstyles below).\n"
            "- beard_styles: Provide EXACTLY 5 beard or facial hair style recommendations. Each recommendation must contain 'name', 'justification', and 'keyword' (which MUST be chosen from the listed beard styles below).\n"
            "- frame_styles: Provide EXACTLY 5 eyewear frame recommendations (prescription glasses or sunglasses). Each recommendation must contain 'name', 'justification', and 'keyword' (which MUST be chosen from the listed frame styles below).\n\n"
            "Available Keywords to choose from (each list MUST contain EXACTLY 5 recommendations with unique keywords from these sets):\n"
            "1. Hairstyles (Select EXACTLY 5 of these keywords):\n"
            "   - classic-undercut\n"
            "   - buzz-cut\n"
            "   - crew-cut\n"
            "   - side-part\n"
            "   - messy-quiff\n"
            "   - slicked-back\n"
            "   - pompadour\n"
            "   - french-crop\n"
            "   - long-waves\n"
            "   - curtain-bangs\n"
            "2. Beard Styles (Select EXACTLY 5 of these keywords):\n"
            "   - corporate-beard\n"
            "   - stubble\n"
            "   - full-beard\n"
            "   - goatee\n"
            "   - circle-beard\n"
            "   - van-dyke\n"
            "   - anchor-beard\n"
            "   - balbo\n"
            "   - short-boxed\n"
            "3. Frame Styles (Select EXACTLY 5 of these keywords):\n"
            "   - aviator-glasses\n"
            "   - wayfarer-glasses\n"
            "   - round-glasses\n"
            "   - square-glasses\n"
            "   - clubmaster-glasses\n"
            "   - cat-eye-glasses\n"
            "   - oval-glasses\n"
            "   - rimless-glasses\n"
            "   - geometric-glasses\n\n"
            "Each list must have EXACTLY 5 unique items. The 'keyword' field MUST match one of the slug keywords above exactly.\n"
            "Do not output any markdown formatting, wrappers, or text before/after the JSON. "
            "You must return a valid JSON object strictly adhering to the schema."
        )

        user_prompt = (
            "Analyze the face in this image and provide a highly detailed, professional analysis "
            "conforming strictly to the requested schema. Pay close attention to proportions and styling rules, "
            "providing exactly 5 recommendations in hairstyles, 5 in beard_styles, and 5 in frame_styles."
        )

        # Call Gemini SDK using gemini-2.5-flash with structured output schema
        response = self.client.models.generate_content(
            model=self.model_name,
            contents=[image_part, user_prompt],
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                response_mime_type="application/json",
                response_schema=VirtualStyleStudioResult,
                temperature=0.2, # Lower temperature for more consistent and clinical results
            )
        )

        # The SDK returns structural parsed data directly in response.parsed
        if hasattr(response, 'parsed') and response.parsed:
            return response.parsed

        # Fallback in case parsed is not populated (though it should be for valid json + response_schema)
        logger.warning("response.parsed was not populated. Attempting to parse response.text manually.")
        if response.text:
            return VirtualStyleStudioResult.model_validate_json(response.text)
        
        raise ValueError("Failed to get a valid response from the Gemini API")

    @staticmethod
    def parse_base64_image(base64_str: str) -> Tuple[bytes, str]:
        """
        Parses a base64 string, handling both raw base64 and standard Data URIs.
        Returns a tuple of (image_bytes, mime_type).
        """
        # Clean whitespace/newlines
        base64_str = base64_str.strip()
        
        # Check if it is a Data URI
        match = re.match(r"^data:(image/[a-zA-Z0-9+.-]+);base64,(.*)$", base64_str, re.DOTALL)
        if match:
            mime_type = match.group(1)
            raw_base64 = match.group(2)
        else:
            # Fallback to image/jpeg if no mime type is specified, assume raw base64
            mime_type = "image/jpeg"
            raw_base64 = base64_str

        # Remove any lingering whitespace or newlines inside the base64 content
        raw_base64 = re.sub(r"\s+", "", raw_base64)
        
        # Add padding if necessary
        missing_padding = len(raw_base64) % 4
        if missing_padding:
            raw_base64 += '=' * (4 - missing_padding)

        image_bytes = base64.b64decode(raw_base64)
        return image_bytes, mime_type
