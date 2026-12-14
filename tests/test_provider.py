import copy
import unittest

from mcp_demo.provider import DemoNetwork


class ProviderTest(unittest.TestCase):
    def setUp(self):
        self.provider = DemoNetwork()

    def test_listar_por_raio_sem_portas_e_sem_reserva(self):
        result = self.provider.list_nearby(0, 0, 15)
        self.assertEqual(len(result["ctos"]), 1)
        self.assertEqual(result["ctos"][0]["id"], "CTO-DEMO-1001-01")
        self.assertNotIn("ports", result["ctos"][0])
        self.assertFalse(result["reserva_realizada"])

    def test_desconhecidas_nao_confirmam_disponibilidade(self):
        result = self.provider.get_ports("CTO-DEMO-1001-01")
        self.assertEqual([p["number"] for p in result["portas_livres"]], [2, 4])
        self.assertFalse(result["reserva_realizada"])

    def test_cto_sem_portas_livres(self):
        self.assertEqual(
            self.provider.get_ports("CTO-DEMO-1003-01")["portas_livres"], []
        )

    def test_rejeita_parametros_invalidos(self):
        for x, y, radius in [
            (True, 0, 500),
            (float("nan"), 0, 500),
            (0, 0, 0),
            (0, 0, 2001),
            (9000, 0, 500),
        ]:
            with self.subTest(values=(x, y, radius)), self.assertRaises(ValueError):
                self.provider.list_nearby(x, y, radius)

    def test_rejeita_cto_inexistente(self):
        with self.assertRaises(ValueError):
            self.provider.get_ports("NAO-EXISTE")

    def test_rejeita_numeracao_duplicada(self):
        cto = self.provider.data["ctos"][0]
        cto["ports"].append(copy.deepcopy(cto["ports"][0]))
        with self.assertRaises(ValueError):
            self.provider.get_ports(cto["id"])

    def test_retorno_nao_muda_a_base(self):
        result = self.provider.get_ports("CTO-DEMO-1001-01")
        result["portas"][1]["status"] = "occupied"
        self.assertEqual(
            len(self.provider.get_ports("CTO-DEMO-1001-01")["portas_livres"]), 2
        )


if __name__ == "__main__":
    unittest.main()
