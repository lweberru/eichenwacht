"""Add a duration mask to the pinned MLS model once, during installation."""
from pathlib import Path

import onnx
from onnx import TensorProto, helper


def prepare(home):
    model = onnx.load(home / "de_DE-mls-medium.onnx")
    graph = model.graph
    # Keep all token embeddings as input to the duration predictor. Only the
    # requested words may occupy audio frames in the subsequent VITS alignment.
    duration, = (node for node in graph.node if list(node.output) == ["w_ceil"])
    if duration.op_type != "Ceil":
        raise ValueError("Unexpected MLS duration predictor")
    position = list(graph.node).index(duration)
    duration.output[0] = "context_duration"
    graph.input.append(helper.make_tensor_value_info("spoken", TensorProto.FLOAT, [1, 1, None]))
    graph.node.insert(position + 1, helper.make_node(
        "Mul", ["context_duration", "spoken"], ["w_ceil"]))
    graph.output.append(helper.make_tensor_value_info("w_ceil", TensorProto.FLOAT, [1, 1, None]))
    onnx.checker.check_model(model)
    onnx.save(model, home / "speech.onnx")


if __name__ == "__main__":
    prepare(Path.cwd())
