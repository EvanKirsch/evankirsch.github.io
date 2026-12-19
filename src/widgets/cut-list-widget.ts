import { WidgetInterface } from "./widget-interface";
import { PageManager } from "../pagination/page-manager";

export class CutListWidget implements WidgetInterface<void> {

  async renderOn(targetEltId: string): Promise<void> {
    const pageManager = PageManager.getInstance();
    const container = await pageManager.getElementById(targetEltId);

    await import("@evankirsch/cut-list-optimizer");

    const optimizer = document.createElement("cut-list-optimizer");
    optimizer.id = "cut-list";
    optimizer.setAttribute("persist", "");
    container.appendChild(optimizer);
  }

}
