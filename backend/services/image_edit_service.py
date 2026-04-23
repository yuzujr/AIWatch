from __future__ import annotations

from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
from services.storage_service import output_path


def validate_selection(selection: dict, image_width: int, image_height: int) -> None:
    required = ('x', 'y', 'width', 'height')
    if not all(key in selection for key in required):
        raise ValueError('选区字段不完整')

    x, y, width, height = map(int, (selection['x'], selection['y'], selection['width'], selection['height']))
    if x < 0 or y < 0 or width <= 0 or height <= 0:
        raise ValueError('选区坐标非法')
    if x + width > image_width or y + height > image_height:
        raise ValueError('选区超出图像边界')


def fake_ai_edit(input_path: Path, selection: dict, prompt: str, project_id: int, frame_id: int | None = None) -> str:
    with Image.open(input_path).convert('RGB') as image:
        width, height = image.size
        validate_selection(selection, width, height)

        x = int(selection['x'])
        y = int(selection['y'])
        w = int(selection['width'])
        h = int(selection['height'])

        region = image.crop((x, y, x + w, y + h))
        prompt_lower = prompt.lower()

        if '模糊' in prompt or 'blur' in prompt_lower:
            region = region.filter(ImageFilter.GaussianBlur(radius=6))
        elif '清晰' in prompt or '锐化' in prompt or 'sharpen' in prompt_lower:
            region = region.filter(ImageFilter.SHARPEN)
        elif '亮' in prompt or 'bright' in prompt_lower:
            region = ImageEnhance.Brightness(region).enhance(1.45)
        elif '蓝' in prompt or 'blue' in prompt_lower:
            overlay = Image.new('RGB', region.size, (40, 110, 255))
            region = Image.blend(region, overlay, 0.35)
        image.paste(region, (x, y))
        draw = ImageDraw.Draw(image)
        draw.rectangle((x, y, x + w, y + h), outline=(79, 140, 255), width=5)
        draw.text((x + 8, max(0, y - 24)), 'AI Edited', fill=(255, 255, 255))

        output_file_path, output_url = output_path(project_id, frame_id)
        image.save(output_file_path)
        return output_url
