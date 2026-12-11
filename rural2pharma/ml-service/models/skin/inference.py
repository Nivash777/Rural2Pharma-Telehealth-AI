
import os
import json
import torch
from PIL import Image
from torchvision import models, transforms

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

with open(os.path.join(BASE_DIR, "model_metadata.json")) as f:
    metadata = json.load(f)

class_to_idx = metadata["class_to_idx"]
idx_to_class = {int(v): k for k, v in class_to_idx.items()}

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

model = models.efficientnet_b0(weights=None)
model.classifier[1] = torch.nn.Linear(
    model.classifier[1].in_features,
    len(class_to_idx)
)

checkpoint = torch.load(
    os.path.join(BASE_DIR, metadata["checkpoint_file"]),
    map_location=device,
    weights_only=False
)

model.load_state_dict(checkpoint["model_state_dict"])
model.to(device)
model.eval()

transform = transforms.Compose([
    transforms.Resize(metadata["resize_size"]),
    transforms.CenterCrop(metadata["input_size"]),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=metadata["normalization"]["mean"],
        std=metadata["normalization"]["std"]
    )
])

def predict_image(image_path, top_k=3):
    image = Image.open(image_path).convert("RGB")
    image_tensor = transform(image).unsqueeze(0).to(device)

    with torch.no_grad():
        outputs = model(image_tensor)
        probabilities = torch.softmax(outputs, dim=1)[0]

    values, indices = torch.topk(
        probabilities,
        min(top_k, len(class_to_idx))
    )

    predictions = []

    for confidence, index in zip(values, indices):
        predictions.append({
            "category": idx_to_class[index.item()],
            "confidence_percent": round(confidence.item() * 100, 2)
        })

    return {
        "predictions": predictions,
        "warning": metadata["usage_warning"]
    }

if __name__ == "__main__":
    import sys

    if len(sys.argv) < 2:
        print("Usage: python inference.py path_to_image")
    else:
        print(predict_image(sys.argv[1]))
