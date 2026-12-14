"""Provedor local: não autentica, não usa rede e não altera portas."""

import copy
import json
import math
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / "demo/data/network.json"


def number(value, label):
    if type(value) not in (int, float) or not math.isfinite(value):
        raise ValueError(f"{label} deve ser um número finito.")
    return float(value)


class DemoNetwork:
    def __init__(self, data_path=DATA):
        self.data = json.loads(Path(data_path).read_text(encoding="utf-8"))
        if self.data.get("synthetic") is not True or self.data.get("unit") != "metres":
            raise ValueError("O provedor exige o cenário fictício em metros.")

    def list_nearby(self, x, y, radius=500):
        x, y, radius = number(x, "X"), number(y, "Y"), number(radius, "Raio")
        if not 1 <= radius <= 2000:
            raise ValueError("O raio deve estar entre 1 e 2000 metros.")
        west, south, east, north = self.data["bounds"]
        if not west <= x <= east or not south <= y <= north:
            raise ValueError("Ponto fora do cenário fictício.")
        records = []
        for cto in self.data["ctos"]:
            distance = math.hypot(cto["x"] - x, cto["y"] - y)
            if distance <= radius:
                records.append(
                    {k: copy.deepcopy(v) for k, v in cto.items() if k != "ports"}
                )
        return {
            "fonte": "Cenário fictício local",
            "ctos": records,
            "reserva_realizada": False,
        }

    def get_ports(self, cto_id):
        if not isinstance(cto_id, str):
            raise ValueError("Informe o código da CTO fictícia.")
        cto = next((c for c in self.data["ctos"] if c["id"] == cto_id), None)
        if not cto:
            raise ValueError("CTO não encontrada no cenário.")
        ports = copy.deepcopy(cto["ports"])
        numbers = [p["number"] for p in ports]
        if any(type(n) is not int or n < 1 for n in numbers) or len(
            set(numbers)
        ) != len(numbers):
            raise ValueError("Cadastro de portas inconsistente.")
        return {
            "fonte": "Cenário fictício local",
            "cto": cto_id,
            "portas": ports,
            "portas_livres": [p for p in ports if p["status"] == "free"],
            "reserva_realizada": False,
        }
