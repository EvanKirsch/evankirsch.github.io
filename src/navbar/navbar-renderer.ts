import { PageRenderer } from "../pagination/page-renderer"
import { LanguageWidget } from "../widgets/language-widget";
import { OpenSourceProjectWidget } from "../widgets/open-source-project-widget";
import { HeroTaglineWidget } from "../widgets/hero-tagline-widget";
import { HomeSummaryWidget } from "../widgets/home-summary-widget";
import { SocialsWidget } from "../widgets/socials-widget";
import { ClosedSourceProjectWidget } from "../widgets/closed-source-project-widget";
import { CommunityResourceWidget } from "../widgets/community-resource-widget";
import { EbirdWidget } from "../widgets/ebird-widget";
import { CutListWidget } from "../widgets/cut-list-widget";

export class NavbarRenderer {

  private socials = [
    new _Social("GitHub", "fa-brands fa-github", "https://github.com/EvanKirsch"),
    new _Social("LinkedIn", "fa-brands fa-linkedin", "https://www.linkedin.com/in/kirsch-j-evan/"),
    new _Social("YouTube", "fa-brands fa-youtube", "https://www.youtube.com/channel/UCX0mgA1nEd7CzpOozJ1qErw"),
    new _Social("Instagram", "fa-brands fa-instagram", "https://www.instagram.com/evankirsch_birds/"),
    // new _Social("Lichess", "fa-solid fa-chess-knight", "https://lichess.org/@/Evan_Kirsch"),
    // new _Social("Strava", "fa-brands fa-strava", "https://www.strava.com/athletes/138548716"),
    // new _Social("eBird", "fa-solid fa-binoculars", "https://ebird.org/profile/MjM3MDAzNw/US"),
    new _Social("Email", "fa-solid fa-envelope", "mailto:kirsch.j.evan+mailto@gmail.com")
  ];

  private pages = [
    new _Page("Home", "/assets/pages/home.html", "home", () => {
      new LanguageWidget().renderOn("programming-languages"); // load this first to reduce api use
      new HeroTaglineWidget().renderOn("hero-tagline");
      new HomeSummaryWidget().renderOn("home-summary");
      new SocialsWidget().renderOn("socials");
      new OpenSourceProjectWidget().renderOn("open-source-projects");
    }),
    new _Page("Open Source Projects", "/assets/pages/osp.html", "open-source-projects", () => { new OpenSourceProjectWidget().renderOn("open-source-projects");}),
    new _Page("Closed Source Projects", "/assets/pages/csp.html", "closed-source-projects", () => { new ClosedSourceProjectWidget().renderOn("closed-source-projects"); }),
    new _Page("Community Resources", "/assets/pages/cdp.html", "community-resources", () => { new CommunityResourceWidget().renderOn("community-resources"); }),
    new _Page("eBird County Tracker", "/assets/pages/bird-nerd.html", "bird-nerd", () => { new EbirdWidget().renderOn("bird-nerd"); }),
    new _Page("Cut List Optimizer", "/assets/pages/cut-list.html", "cut-list-optimizer", () => { new CutListWidget().renderOn("cut-list-optimizer"); }),
    new _Page("Notes", "/assets/pages/notes.html", "notes", () => { new LanguageWidget().renderOn("programming-languages"); })
  ];

  public renderNavbar() {
    const navbarNav = document.createElement("nav");
    navbarNav.id = "nav-bar";
    navbarNav.classList.add("navbar");
    navbarNav.classList.add("navbar-default");
    const navbarDiv = document.createElement("div")
    navbarDiv.classList.add("container-fluid")

    const navbarHeader = this.buildNavbarHeader();
    const navbarNavUl = this.buildNavbarUl();
    navbarNav.appendChild(navbarDiv);
    navbarDiv.appendChild(navbarHeader)
    navbarNav.appendChild(navbarNavUl);
    (<HTMLDivElement> document.getElementById("main-body")).appendChild(navbarNav);

    navbarNav.addEventListener("click", (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (<HTMLElement> e.target).closest("a");
      if (a == null || a.target === "_blank" || a.origin !== window.location.origin) return;
      e.preventDefault();
      if (a.pathname !== window.location.pathname) history.pushState(null, "", a.pathname);
      this.activatePageByPath(navbarNavUl);
    });
    window.addEventListener("popstate", () => this.activatePageByPath(navbarNavUl));
  }

  private pathFor(slug : string) : string {
    return slug === this.pages[0]?.slug ? "/" : `/${slug}/`;
  }

  private slugFromLocation() : string {
    return window.location.pathname.replace(/^\/+|\/+$/g, "");
  }

  private buildNavbarHeader() : HTMLDivElement {
    const navbarHeader = document.createElement("div");
    navbarHeader.id = "nav-bar-header";
    navbarHeader.classList.add("navbar-header");

    const navbarBrand = document.createElement("a");
    navbarBrand.innerText = "EvanKirsch.org";
    navbarBrand.href = "/";
    navbarBrand.classList.add("navbar-brand");
    navbarHeader.appendChild(navbarBrand);

    const socialsContainer = document.createElement("div");
    socialsContainer.id = "navbar-socials";
    this.socials.forEach(social => {
      const a = document.createElement("a");
      a.href = social.href;
      a.target = "_blank";
      a.setAttribute("aria-label", social.label);
      a.classList.add("navbar-brand-social");
      const icon = document.createElement("i");
      icon.className = social.icon;
      a.appendChild(icon);
      socialsContainer.appendChild(a);
    });
    navbarHeader.appendChild(socialsContainer);

    return navbarHeader;
  }

  private buildNavbarUl() : HTMLUListElement {
    const navbarUl = document.createElement("ul");
    navbarUl.classList.add("nav");
    navbarUl.classList.add("navbar-nav");

    for(let i = 0; i < this.pages.length; i++) {
      const curPage = this.pages[i];
      if (curPage != null) {
        navbarUl.appendChild(this.buildNavbarNavLi(curPage.label, curPage.file, curPage.slug));
      }
    }

    const legacySlug = window.location.hash.replace("#", "");
    if (this.pages.some(p => p.slug === legacySlug)) {
      history.replaceState(null, "", this.pathFor(legacySlug));
    }
    this.activatePageByPath(navbarUl);

    return navbarUl;
  }

  private async activatePageByPath(navbarUl: HTMLUListElement) {
    const slug = this.slugFromLocation();
    let pageIndex = this.pages.findIndex(p => p.slug === slug);
    if (pageIndex < 0) {
      pageIndex = 0;
    }

    const page = this.pages[pageIndex];
    navbarUl.querySelectorAll("li").forEach(li => li.classList.remove("active"));
    navbarUl.querySelectorAll("li")[pageIndex]?.classList.add("active");
    if(page !== undefined) {
      const path = this.pathFor(page.slug);
      if (window.location.pathname !== path) {
        history.replaceState(null, "", path + window.location.search);
      }
      document.title = pageIndex === 0 ? "Evan Kirsch" : `${page.label} | Evan Kirsch`;
      document.querySelector('link[rel="canonical"]')?.setAttribute("href", `https://evankirsch.org${path}`);
      await new PageRenderer().renderPage(page.file);
      page.hook();
    }
  }

  private buildNavbarNavLi(innerText : string, filepath : string = "", slug : string = "") : HTMLLIElement {
    const navbarNavLi = document.createElement("li");
    navbarNavLi.setAttribute("data-filepath", filepath);
    const navbarNavLiA = document.createElement("a");
    navbarNavLiA.innerText = innerText;
    navbarNavLiA.href = this.pathFor(slug);
    navbarNavLi.appendChild(navbarNavLiA);
    return navbarNavLi;
  }

}

class _Page {
  label : string;
  file : string;
  slug : string;
  hook : () => void;

  constructor(label : string, file: string, slug: string, hook: () => void = () => {}) {
    this.label = label;
    this.file = file;
    this.slug = slug;
    this.hook = hook;
  }
}

class _Social {
  label: string;
  icon: string;
  href: string;

  constructor(label: string, icon: string, href: string) {
    this.icon = icon;
    this.label = label;
    this.href = href;
  }
}
