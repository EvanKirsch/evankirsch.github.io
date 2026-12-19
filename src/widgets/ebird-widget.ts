import { WidgetInterface } from "./widget-interface";
import { PageManager } from "../pagination/page-manager";

export class EbirdWidget implements WidgetInterface<void> {

  // raw.githubusercontent.com serves CORS headers; release asset downloads don't.
  private static dataSrc = "https://raw.githubusercontent.com/EvanKirsch/ebird-tracker/master/src/data/summary.json";

  async renderOn(targetEltId: string): Promise<void> {
    const pageManager = PageManager.getInstance();
    const container = await pageManager.getElementById(targetEltId);

    await import("@evankirsch/ebird-dashboard");

    const dashboard = document.createElement("ebird-county-dashboard");
    dashboard.setAttribute("src", EbirdWidget.dataSrc);
    container.appendChild(dashboard);
  }

}
