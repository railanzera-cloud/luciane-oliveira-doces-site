import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {PRODUCTS} from "../app/catalog.ts";
import {getTrufadaVariant,TRUFADAS_ACTIVE_ITEM_KEYS} from "../supabase/functions/_shared/trufadas-variants.mjs";
import {quoteCartItems} from "../supabase/functions/_shared/commerce-catalog.mjs";
const p=(variant_id,quantity=1)=>({product_id:"trufada-oreo",variant_id,quantity,option_ids:[]});
test("Oreo P/M/G parity with Coco, independently stocked",()=>{
 const item=PRODUCTS.find(x=>x.id==="trufada-oreo");
 assert.deepEqual(item.variants.map(v=>[v.id,v.price]),[["p",14.9],["m",16.9],["g",18.9]]);
 for(const size of ["p","m","g"]) { const v=getTrufadaVariant("trufada-oreo",size);assert.equal(v.priceCents,getTrufadaVariant("trufada-coco-queimado",size).priceCents);assert.equal(v.itemKey,"trufada_oreo_"+size); }
 assert.equal(new Set(TRUFADAS_ACTIVE_ITEM_KEYS).size,12);
});
test("Oreo isolated quantities, mixed cart, names and price",()=>{
 const mixed=quoteCartItems([p("m"),p("g")]);assert.equal(mixed.subtotalCents,3580);
 assert.equal(quoteCartItems([p("m",2)]).subtotalCents,3380);assert.equal(quoteCartItems([p("g",2)]).subtotalCents,3780);
 assert.equal(quoteCartItems([p("p")]).subtotalCents,1490);
 assert.deepEqual(mixed.items.map(x=>x.item_key),["trufada_oreo_m","trufada_oreo_g"]);assert.deepEqual(mixed.items.map(x=>x.size_label),["Pacote M","Pacote G"]);
 assert.ok(mixed.items.every(x=>x.name==="Pipocas Trufadas — Oreo"));
 assert.equal(quoteCartItems([p("m"),{product_id:"fatia-oreo-ninho-chocolate",variant_id:"fatia",quantity:1,option_ids:["sem-calda"]}]).subtotalCents,3890);
 assert.throws(()=>quoteCartItems([p("400ml")]));assert.throws(()=>quoteCartItems([p("m",100)]));
});
test("Oreo uses the stock gate, separate admin control and shareable selection",()=>{
 const page=readFileSync("app/page.tsx","utf8"),nav=readFileSync("app/menu-navigation.ts","utf8"),admin=readFileSync("components/admin-trufadas-stock.tsx","utf8"),sql=readFileSync("supabase/migrations/20261129154500_trufadas_oreo_pmg.sql","utf8");
 assert.match(page,/trufadaOreoFromUrl/);assert.match(nav,/params.get\("sabor"\) === "oreo"/);assert.match(page,/availability.ordersOpen && availability.source === "supabase"/);assert.match(page,/disabled=\{!cupProduct \|\| cupAdding \|\| !available\}/);
 assert.match(admin,/Object.values\(TRUFADAS_VARIANTS\)/);for(const size of ["p","m","g"])assert.ok(sql.includes("'trufada_oreo_"+size+"',0,false"));
});
