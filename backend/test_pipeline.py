from pipeline_logic import count_nodes_edges, is_dag
from schemas import EdgeModel, NodeModel


def n(*ids):
    return [NodeModel(id=i) for i in ids]


def e(*pairs):
    return [EdgeModel(source=s, target=t) for s, t in pairs]


class TestIsDag:
    def test_empty_pipeline_is_dag(self):
        assert is_dag(n(), e()) is True

    def test_single_node_no_edges_is_dag(self):
        assert is_dag(n("a"), e()) is True

    def test_linear_chain_is_dag(self):
        assert is_dag(n("a", "b", "c"), e(("a", "b"), ("b", "c"))) is True

    def test_simple_two_node_cycle_is_not_dag(self):
        assert is_dag(n("a", "b"), e(("a", "b"), ("b", "a"))) is False

    def test_self_loop_is_not_dag(self):
        assert is_dag(n("a"), e(("a", "a"))) is False

    def test_disconnected_components_one_cyclic_one_acyclic_is_not_dag(self):
        nodes = n("a", "b", "c", "d")
        edges = e(("a", "b"), ("c", "d"), ("d", "c"))
        assert is_dag(nodes, edges) is False

    def test_dangling_edge_reference_does_not_raise(self):
        # edge references an id not present in nodes
        nodes = n("a")
        edges = e(("a", "ghost"))
        assert is_dag(nodes, edges) is True


class TestCountNodesEdges:
    def test_counts_empty(self):
        assert count_nodes_edges(n(), e()) == (0, 0)

    def test_counts_nonempty(self):
        nodes = n("a", "b", "c")
        edges = e(("a", "b"), ("b", "c"))
        assert count_nodes_edges(nodes, edges) == (3, 2)
