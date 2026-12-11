import { expect, test } from "@playwright/test";
import albums from "../../data/gallery-draft.json";

test("exclude only Doha promotional signage while keeping future concepts", () => {
  const doha = albums.find(a => a.id === "doha")!;
  for (const n of ["001","002","003","004"]) expect(doha.images).not.toContain("/gallery/doha/"+n+".webp");
  expect(doha.images).toContain("/gallery/doha/005.webp");
  expect(doha.images).toContain("/gallery/doha/019.webp");
  expect(albums.find(a => a.id === "riwa-1")!.images.length).toBeGreaterThan(0);
  expect(albums.find(a => a.id === "riwa-2")!.images.length).toBeGreaterThan(0);
  expect(albums.find(a => a.id === "dhahban")!.images.length).toBeGreaterThan(0);
});

for (const locale of ["ar","en"] as const) {
  const ar=locale==="ar";
  const routes=[
    [ar?"/doha":"/en/projects/doha-hills","contact"],
    [ar?"/riwa1":"/en/riwa1","interest"],
    [ar?"/riwa2":"/en/riwa2","interest"],
    ["/"+locale+"/stations/dhahban","contact"],
  ];
  for (const [route,target] of routes) {
    test("single interest link and project-specific gallery "+route, async ({page}) => {
      await page.goto(route);
      const nav=page.getByRole("navigation",{name:ar?"أقسام المشروع":"Project sections",exact:true});
      await expect(nav.getByRole("link")).toHaveCount(5);
      const contact=nav.locator(`a[href="#${target}"]`);
      await expect(contact).toHaveCount(1);
      await expect(contact).toBeVisible();
      for(const id of ["overview","project-plan","project-gallery"]){
        await expect(nav.locator(`a[href="#${id}"]`)).toBeVisible();
        await expect(page.locator(`#${id}`)).toHaveCount(1);
      }
      const name=await page.locator("main h1").first().innerText();
      const gallery=page.locator(".awaed-project-gallery");
      await expect(gallery.getByRole("heading",{name:ar?"معرض "+name:name+" Gallery",exact:true})).toBeVisible();
      await expect(gallery.getByTestId("gallery-images").locator("img").first()).toBeVisible();
      await contact.click();
      await expect(page).toHaveURL(new RegExp("#"+target+"$"));
      const form=page.locator("#"+target+" form");
      await expect(form).toHaveCount(1);
      await expect(form).toBeVisible();
      await expect(form.locator('input[name="name"]')).toHaveAttribute("required","");
      await expect(form.locator('input[name="phone"]')).toHaveAttribute("required","");
      await expect(form.locator('button[name="channel"][value="whatsapp"]')).toBeVisible();
      if(target==="interest" || route.includes("doha")){
        await expect(form.locator('input[name="category"]')).toHaveValue("interest");
        await expect(form.locator('textarea[name="message"]')).toHaveCount(0);
      }
    });
  }
}
