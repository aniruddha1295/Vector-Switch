from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from pipeline_logic import count_nodes_edges, is_dag
from schemas import PipelineRequest, PipelineResponse

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get('/')
def read_root():
    return {'Ping': 'Pong'}


@app.post('/pipelines/parse', response_model=PipelineResponse)
def parse_pipeline(pipeline: PipelineRequest) -> PipelineResponse:
    num_nodes, num_edges = count_nodes_edges(pipeline.nodes, pipeline.edges)
    return PipelineResponse(
        num_nodes=num_nodes,
        num_edges=num_edges,
        is_dag=is_dag(pipeline.nodes, pipeline.edges),
    )
