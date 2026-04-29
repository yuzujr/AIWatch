from __future__ import annotations

from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
from services.storage_service import output_path


def _validate_rect(selection: dict, image_width: int, image_height: int) -> tuple[int, int, int, int]:
    required = ('x', 'y', 'width', 'height')
    if not all(key in selection for key in required):
        raise ValueError('选区字段不完整')

    x, y, width, height = map(int, (selection['x'], selection['y'], selection['width'], selection['height']))
    if x < 0 or y < 0 or width <= 0 or height <= 0:
        raise ValueError('选区坐标非法')
    if x + width > image_width or y + height > image_height:
        raise ValueError('选区超出图像边界')
    return x, y, width, height


def validate_selection(selection: dict, image_width: int, image_height: int) -> None:
    x, y, width, height = _validate_rect(selection, image_width, image_height)
    selection_type = (selection.get('type') or 'rect').lower()

    if selection_type == 'brush':
        points = selection.get('points')
        if not isinstance(points, list) or len(points) < 2:
            raise ValueError('涂抹选区点集不完整')

        for point in points:
            if not isinstance(point, dict) or 'x' not in point or 'y' not in point:
                raise ValueError('涂抹选区点格式非法')
            px, py = int(point['x']), int(point['y'])
            if px < 0 or py < 0 or px >= image_width or py >= image_height:
                raise ValueError('涂抹选区点超出图像边界')

        radius = int(selection.get('brush_radius', 8))
        if radius <= 0:
            raise ValueError('涂抹半径非法')

    if selection_type not in ('rect', 'brush'):
        raise ValueError('不支持的选区类型')


def _apply_prompt_transform(region: Image.Image, prompt: str) -> Image.Image:
    prompt_lower = prompt.lower()

    if '模糊' in prompt or 'blur' in prompt_lower:
        return region.filter(ImageFilter.GaussianBlur(radius=6))
    if '清晰' in prompt or '锐化' in prompt or 'sharpen' in prompt_lower:
        return region.filter(ImageFilter.SHARPEN)
    if '亮' in prompt or 'bright' in prompt_lower:
        return ImageEnhance.Brightness(region).enhance(1.45)
    if '蓝' in prompt or 'blue' in prompt_lower:
        overlay = Image.new('RGB', region.size, (40, 110, 255))
        return Image.blend(region, overlay, 0.35)

    return region


def fake_ai_edit(input_path: Path, selection: dict, prompt: str, project_id: int, frame_id: int | None = None) -> str:
    with Image.open(input_path).convert('RGB') as image:
        width, height = image.size
        validate_selection(selection, width, height)

        x, y, w, h = map(int, (selection['x'], selection['y'], selection['width'], selection['height']))
        region = image.crop((x, y, x + w, y + h))
        edited_region = _apply_prompt_transform(region, prompt)

        selection_type = (selection.get('type') or 'rect').lower()
        if selection_type == 'brush':
            mask = Image.new('L', (width, height), 0)
            draw_mask = ImageDraw.Draw(mask)
            radius = int(selection.get('brush_radius', 8))
            points = [(int(p['x']), int(p['y'])) for p in selection['points']]
            draw_mask.line(points, fill=255, width=max(2, radius * 2), joint='curve')
            for px, py in points:
                draw_mask.ellipse((px - radius, py - radius, px + radius, py + radius), fill=255)

            mask_region = mask.crop((x, y, x + w, y + h))
            image.paste(edited_region, (x, y), mask_region)
        else:
            image.paste(edited_region, (x, y))

        draw = ImageDraw.Draw(image)
        if selection_type == 'brush':
            radius = int(selection.get('brush_radius', 8))
            points = [(int(p['x']), int(p['y'])) for p in selection['points']]
            draw.line(points, fill=(79, 140, 255), width=max(2, radius), joint='curve')
            for px, py in points:
                draw.ellipse((px - 2, py - 2, px + 2, py + 2), fill=(79, 140, 255))
        else:
            draw.rectangle((x, y, x + w, y + h), outline=(79, 140, 255), width=3)
        draw.text((x + 8, max(0, y - 24)), 'AI Edited', fill=(255, 255, 255))

        output_file_path, output_url = output_path(project_id, frame_id)
        image.save(output_file_path)
        return output_url
