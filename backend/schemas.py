from typing import List, Optional

from pydantic import BaseModel


class NodeModel(BaseModel):
    id: str
    type: Optional[str] = None


class EdgeModel(BaseModel):
    source: str
    target: str


class PipelineRequest(BaseModel):
    nodes: List[NodeModel]
    edges: List[EdgeModel]


class PipelineResponse(BaseModel):
    num_nodes: int
    num_edges: int
    is_dag: bool
