from typing import List, Tuple

from schemas import EdgeModel, NodeModel

WHITE, GRAY, BLACK = "white", "gray", "black"


def count_nodes_edges(nodes: List[NodeModel], edges: List[EdgeModel]) -> Tuple[int, int]:
    return len(nodes), len(edges)


def is_dag(nodes: List[NodeModel], edges: List[EdgeModel]) -> bool:
    adj = {node.id: [] for node in nodes}
    all_ids = {node.id for node in nodes}

    for edge in edges:
        adj.setdefault(edge.source, []).append(edge.target)
        all_ids.add(edge.source)
        all_ids.add(edge.target)

    color = {node_id: WHITE for node_id in all_ids}

    def dfs(node_id: str) -> bool:
        color[node_id] = GRAY
        for neighbor in adj.get(node_id, []):
            if color[neighbor] == GRAY:
                return True
            if color[neighbor] == WHITE and dfs(neighbor):
                return True
        color[node_id] = BLACK
        return False

    for node_id in list(all_ids):
        if color[node_id] == WHITE:
            if dfs(node_id):
                return False

    return True
