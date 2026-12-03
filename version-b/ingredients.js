"use strict";

const ingredient = (name, quantity, unit, category) => ({ name, quantity, unit, category });
const fresh = (name, quantity, unit = "克") => ingredient(name, quantity, unit, "蔬菜");
const protein = (name, quantity, unit = "克") => ingredient(name, quantity, unit, "肉蛋");
const seasoning = (name, quantity = null, unit = "适量") => ingredient(name, quantity, unit, "粮油调味");

const DISH_INGREDIENTS = {
  "tomato-beef": [
    protein("牛腩", 500), fresh("番茄", 2, "个"), fresh("土豆", 2, "个"),
    fresh("姜", 4, "片"), fresh("大葱", 1, "段"), seasoning("料酒"),
    seasoning("生抽"), seasoning("老抽"), seasoning("冰糖"), seasoning("盐")
  ],
  "scallion-chicken-rice": [
    protein("去骨鸡腿", 2, "只"), ingredient("大米", 200, "克", "米面主食"),
    fresh("小葱", 4, "根"), fresh("姜", 3, "片"), seasoning("生抽"),
    seasoning("老抽"), seasoning("料酒"), seasoning("食用油"), seasoning("盐")
  ],
  "garlic-shrimp": [
    ingredient("鲜虾", 400, "克", "水产"), fresh("蒜", 6, "瓣"),
    seasoning("黄油", 20, "克"), seasoning("黑胡椒"), seasoning("盐"), seasoning("欧芹碎")
  ],
  "mushroom-greens": [
    fresh("菜心", 300), fresh("鲜香菇", 150), fresh("蒜", 2, "瓣"),
    seasoning("蚝油"), seasoning("生抽"), seasoning("水淀粉"), seasoning("食用油"), seasoning("盐")
  ],
  "mapo-tofu": [
    ingredient("北豆腐", 400, "克", "豆制品"), protein("猪肉末", 100),
    fresh("蒜", 2, "瓣"), fresh("姜", 2, "片"), fresh("小葱", 1, "根"),
    seasoning("豆瓣酱"), seasoning("豆豉"), seasoning("花椒粉"), seasoning("生抽"),
    seasoning("水淀粉"), seasoning("食用油")
  ],
  "melon-meatball-soup": [
    fresh("冬瓜", 400), protein("猪肉馅", 300), protein("鸡蛋", 1, "个"),
    fresh("姜", 3, "片"), fresh("小葱", 1, "根"), seasoning("白胡椒"),
    seasoning("生抽"), seasoning("水淀粉"), seasoning("盐"), seasoning("香油")
  ],
  "pepper-pork": [
    protein("猪里脊", 250), fresh("青椒", 2, "个"), fresh("姜", 2, "片"), fresh("蒜", 2, "瓣"),
    seasoning("生抽"), seasoning("料酒"), seasoning("水淀粉"), seasoning("食用油"), seasoning("盐")
  ],
  "teriyaki-salmon": [
    ingredient("三文鱼排", 400, "克", "水产"), fresh("西兰花", 200),
    seasoning("生抽"), seasoning("味醂"), seasoning("蜂蜜"), seasoning("食用油"), seasoning("熟白芝麻")
  ],
  "cabbage-dumplings": [
    ingredient("饺子皮", 40, "张", "米面主食"), protein("猪肉馅", 300), fresh("白菜", 400),
    fresh("姜", 3, "片"), fresh("小葱", 2, "根"), seasoning("生抽"),
    seasoning("蚝油"), seasoning("香油"), seasoning("白胡椒"), seasoning("盐")
  ],
  "potato-shreds": [
    fresh("土豆", 2, "个"), fresh("干辣椒", 2, "个"), fresh("蒜", 2, "瓣"), fresh("小葱", 1, "根"),
    seasoning("香醋"), seasoning("食用油"), seasoning("盐"), seasoning("花椒")
  ],
  "corn-rib-soup": [
    protein("猪排骨", 500), fresh("玉米", 1, "根"), fresh("胡萝卜", 1, "根"),
    fresh("姜", 4, "片"), seasoning("料酒"), seasoning("盐"), seasoning("白胡椒")
  ],
  "chicken-soba": [
    protein("鸡胸肉", 250), ingredient("荞麦面", 200, "克", "米面主食"),
    fresh("黄瓜", 1, "根"), fresh("蒜", 2, "瓣"), fresh("小葱", 1, "根"),
    seasoning("芝麻酱"), seasoning("生抽"), seasoning("香醋"), seasoning("香油"), seasoning("熟白芝麻")
  ]
};

const SHOPPING_CATEGORY_ORDER = ["蔬菜", "肉蛋", "水产", "豆制品", "米面主食", "粮油调味", "其他"];
