import {test,expect} from "@playwright/test";
test("catalogue motion is decorative and search remains functional",async({page})=>{
 await page.goto("/catalogue/");
 const search=page.getByRole("searchbox",{name:"Rechercher un vêtement"});
 await search.focus();
 const symbol=page.locator(".rf-search-motion canvas");
 await expect(symbol).toHaveAttribute("aria-hidden","true");
 await search.fill("zzzz-no-match");
 await expect(page.getByRole("status")).toContainText("0 pièce");
 await expect(page.getByText("Aucune pièce trouvée.")).toBeVisible();
 await search.clear();
 await expect(page.locator(".product-card").first()).toBeVisible();
});
test("reduced motion retains catalogue interaction",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.goto("/catalogue/");
 await page.getByRole("searchbox").focus();
 await expect(page.locator(".rf-search-motion canvas")).toHaveCSS("visibility","hidden");
 await page.getByRole("button",{name:/Filtres/}).click();
 await page.getByRole("combobox",{name:"Trier le catalogue"}).selectOption("price-asc");
 await expect(page.locator(".product-card").first()).toBeVisible();
});
