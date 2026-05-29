import json
import sys
from pathlib import Path

import torch
from PIL import Image, ImageOps
import torchvision.transforms as transforms

from model import MNISTModel


BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "mnist_model.pth"

transform = transforms.Compose([
    transforms.Resize((28, 28)),
    transforms.ToTensor(),
    transforms.Normalize((0.5,), (0.5,))
])


def load_model():
    model = MNISTModel()
    state_dict = torch.load(MODEL_PATH, map_location="cpu")
    model.load_state_dict(state_dict)
    model.eval()
    return model


def predict(image_path):
    model = load_model()
    image = Image.open(image_path).convert("L")
    image = ImageOps.invert(image)
    image_tensor = transform(image).unsqueeze(0)

    with torch.no_grad():
        output = model(image_tensor)
        probabilities = torch.exp(output).squeeze(0)
        confidence, digit = torch.max(probabilities, dim=0)

    return {
        "digit": int(digit.item()),
        "confidence": float(confidence.item()),
        "probabilities": [float(value) for value in probabilities.tolist()]
    }


def main():
    if len(sys.argv) != 2:
        print(json.dumps({"error": "Usage: python predict.py <image_path>"}))
        raise SystemExit(2)

    result = predict(sys.argv[1])
    print(json.dumps(result, ensure_ascii=False))


if __name__ == "__main__":
    main()
