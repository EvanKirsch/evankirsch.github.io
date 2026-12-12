import { WidgetInterface } from "./widget-interface";
import { PageManager } from "../pagination/page-manager";

export class EbirdWidget implements WidgetInterface<void> {

  private static scriptSrc = "./assets/ebird/ebird-county-dashboard.js";
  private static dataSrc = "./assets/ebird/summary.json";

  async renderOn(targetEltId: string): Promise<void> {
    const pageManager = PageManager.getInstance();
    const container = await pageManager.getElementById(targetEltId);

    this.loadScript();

    const dashboard = document.createElement("ebird-county-dashboard");
    dashboard.setAttribute("src", EbirdWidget.dataSrc);
    container.appendChild(dashboard);
  }

  private loadScript() {
    if (document.querySelector(`script[src="${EbirdWidget.scriptSrc}"]`)) {
      return;
    }
    const script = document.createElement("script");
    script.type = "module";
    script.src = EbirdWidget.scriptSrc;
    document.head.appendChild(script);
  }

}
