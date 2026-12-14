"""Executar a partir da raiz: python -m mcp_demo.server."""

from typing import Annotated

from mcp.server.fastmcp import FastMCP
from mcp.types import ToolAnnotations
from pydantic import Field

from mcp_demo.provider import DemoNetwork

server = FastMCP("Auto-Viabilidade-Demo")
provider = DemoNetwork()
ReadOnly = ToolAnnotations(
    readOnlyHint=True, destructiveHint=False, openWorldHint=False
)
Coordinate = Annotated[float, Field(strict=True)]


@server.tool(annotations=ReadOnly)
def demo_listar_ctos(
    x: Coordinate, y: Coordinate, raio_metros: Coordinate = 500.0
) -> dict:
    """Lista CTOs inventadas por raio no plano X/Y em metros. Não consulta operadora."""
    return provider.list_nearby(x, y, raio_metros)


@server.tool(annotations=ReadOnly)
def demo_consultar_portas(cto: str) -> dict:
    """Consulta somente portas do cenário fictício, sem reserva e sem alterar dados."""
    return provider.get_ports(cto)


if __name__ == "__main__":
    server.run()
