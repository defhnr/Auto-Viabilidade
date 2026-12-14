import json
import sys
import unittest
from pathlib import Path

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client


def payload(result):
    if result.structuredContent is not None:
        return result.structuredContent
    return json.loads(
        next(block.text for block in result.content if block.type == "text")
    )


class MCPRoundTripTest(unittest.IsolatedAsyncioTestCase):
    async def test_protocolo_real_e_consultas_do_cenario(self):
        params = StdioServerParameters(
            command=sys.executable,
            args=["-m", "mcp_demo.server"],
            cwd=str(Path(__file__).resolve().parents[1]),
        )
        async with stdio_client(params) as (read, write):
            async with ClientSession(read, write) as session:
                await session.initialize()
                tools = await session.list_tools()
                self.assertEqual(
                    {t.name for t in tools.tools},
                    {"demo_listar_ctos", "demo_consultar_portas"},
                )
                self.assertTrue(all(t.annotations.readOnlyHint for t in tools.tools))
                result = await session.call_tool(
                    "demo_listar_ctos", {"x": 0.0, "y": 0.0, "raio_metros": 15.0}
                )
                self.assertFalse(result.isError)
                self.assertEqual(len(payload(result)["ctos"]), 1)
                result = await session.call_tool(
                    "demo_consultar_portas", {"cto": "CTO-DEMO-1001-01"}
                )
                self.assertEqual(
                    [p["number"] for p in payload(result)["portas_livres"]], [2, 4]
                )
                self.assertFalse(payload(result)["reserva_realizada"])
                invalid = await session.call_tool(
                    "demo_consultar_portas", {"cto": "NAO-EXISTE"}
                )
                self.assertTrue(invalid.isError)


if __name__ == "__main__":
    unittest.main()
