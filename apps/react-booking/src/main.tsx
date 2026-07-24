import { mount } from "./bootstrap/mount";
import "./index.css";

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Missing #root element");
}

void mount(rootElement);
