import { WidgetInterface } from "./widget-interface";
import { PageManager } from "../pagination/page-manager";

export class CutListWidget implements WidgetInterface<void> {

  private static scriptSrc = "./assets/cut-list/cut-list-optimizer.js";

  async renderOn(targetEltId: string): Promise<void> {
    const pageManager = PageManager.getInstance();
    const container = await pageManager.getElementById(targetEltId);

    this.loadScript();

    const optimizer = document.createElement("cut-list-optimizer");
    optimizer.id = "cut-list";
    optimizer.setAttribute("persist", "");
    container.appendChild(optimizer);
  }

  private loadScript() {
    if (document.querySelector(`script[src="${CutListWidget.scriptSrc}"]`)) {
      return;
    }
    const script = document.createElement("script");
    script.type = "module";
    script.src = CutListWidget.scriptSrc;
    document.head.appendChild(script);
  }

}
