(() => {
  const ingredient = (name, amount, unit, group) => ({ name, amount, unit, group });
  const many = items => items.map(item => Array.isArray(item)
    ? ingredient(...item)
    : ingredient(item, null, '适量', 'pantry'));
  const curatedPhotos = {
    'tomato-egg': '01-tomato-egg.webp',
    'mushroom-greens': '02-mushroom-bok-choy.webp',
    'teriyaki-chicken': '03-teriyaki-chicken.webp',
    'spicy-hotpot': '05-beef-hotpot.webp',
    'teriyaki-salmon': 'teriyaki-salmon.webp',
    'potato-shreds': 'potato-shreds.webp'
  };
  const photo = id => curatedPhotos[id]
    ? `../shared/catalog-premium/${curatedPhotos[id]}`
    : `../shared/catalog/${id}.webp`;
  const makeRecipe = (id, name, kind, category, minutes, description, aliases, tags, ingredients, extra = {}) => {
    const normalizedAliases = [...new Set(aliases.filter(alias => alias && alias !== name))];
    const normalizedTags = [...new Set([...tags, ...(minutes <= 25 ? ['quick'] : []), ...(kind === 'hotpot' ? ['hotpot'] : [])])];
    const normalizedIngredients = many(ingredients);
    return {
      id,
      name,
      kind,
      category,
      categoryName: category,
      minutes,
      description,
      image: photo(id),
      ingredients: normalizedIngredients,
      tags: normalizedTags,
      aliases: normalizedAliases,
      words: [...new Set([name, ...normalizedAliases, category, ...normalizedTags, ...normalizedIngredients.map(item => item.name)])],
      ...extra
    };
  };
  const dish = (id, name, category, minutes, description, aliases, tags, ingredients, extra = {}) =>
    makeRecipe(id, name, 'dish', category, minutes, description, aliases, tags, ingredients, extra);
  const hotpot = (id, name, minutes, description, aliases, tags, ingredients, extra = {}) =>
    makeRecipe(id, name, 'hotpot', '一起涮锅', minutes, description, aliases, tags, ingredients, extra);

  window.HOME_RECIPES = [
    dish('tomato-egg', '番茄炒蛋', '蛋与豆腐', 15, '番茄炒出软糯果肉，裹住金黄鸡蛋，拌饭刚好。', ['西红柿炒鸡蛋', '番茄鸡蛋'], ['egg-tofu'], [
      ['番茄', 2, '个', 'vegetable'], ['鸡蛋', 3, '枚', 'protein'], ['小葱', 1, '根', 'vegetable'], ['食用油', 15, '毫升', 'pantry'], ['盐', 2, '克', 'pantry'], ['白糖', 2, '克', 'pantry']
    ]),
    dish('garlic-shrimp', '蒜香黄油虾', '鱼虾水产', 20, '虾肉弹嫩，蒜末和黄油小火炒香，出锅就能把一盘分光。', ['黄油蒜香虾', '蒜香虾'], ['seafood'], [
      ['鲜虾', 300, '克', 'protein'], ['蒜', 1, '头', 'vegetable'], ['黄油', 15, '克', 'pantry'], ['盐', 2, '克', 'pantry'], '黑胡椒'
    ]),
    dish('teriyaki-chicken', '照烧鸡腿饭', '主食小吃', 30, '亮亮的照烧汁裹住鸡腿，配上米饭和西兰花就是一餐。', ['照烧鸡饭', '照烧鸡肉饭'], ['meat', 'staple', 'regional'], [
      ['去骨鸡腿', 2, '只', 'protein'], ['大米', 200, '克', 'staple'], ['西兰花', 100, '克', 'vegetable'], ['生抽', 25, '毫升', 'pantry'], ['蜂蜜', 15, '克', 'pantry'], ['姜', 5, '克', 'vegetable'], ['料酒', 15, '毫升', 'pantry']
    ]),
    dish('pepper-pork', '青椒肉丝', '家常肉菜', 20, '青椒脆、肉丝嫩，是很快就能端上桌的下饭菜。', ['青椒炒肉丝', '青辣椒肉丝'], ['meat'], [
      ['猪里脊', 250, '克', 'protein'], ['青椒', 2, '个', 'vegetable'], ['蒜', 2, '瓣', 'vegetable'], ['生抽', 15, '毫升', 'pantry'], ['食用油', 15, '毫升', 'pantry'], ['料酒', 10, '毫升', 'pantry'], ['淀粉', 5, '克', 'staple'], ['盐', 2, '克', 'pantry']
    ]),
    dish('mushroom-greens', '香菇青菜', '清爽素菜', 15, '香菇鲜嫩、青菜清脆，一盘简单的绿色家常菜。', ['香菇炒青菜', '香菇油菜'], ['vegetable'], [
      ['上海青', 300, '克', 'vegetable'], ['鲜香菇', 150, '克', 'vegetable'], ['蒜', 2, '瓣', 'vegetable'], ['食用油', 10, '毫升', 'pantry'], ['盐', 2, '克', 'pantry']
    ]),
    dish('mapo-tofu', '家常麻婆豆腐', '蛋与豆腐', 25, '嫩豆腐裹住麻辣酱香，汤汁收浓后特别适合下饭。', ['麻婆豆腐', '麻辣豆腐'], ['meat', 'egg-tofu', 'regional', 'spicy'], [
      ['嫩豆腐', 400, '克', 'protein'], ['猪肉末', 100, '克', 'protein'], ['豆瓣酱', 20, '克', 'pantry'], ['生抽', 10, '毫升', 'pantry'], ['花椒粉', 2, '克', 'pantry'], ['小葱', 1, '根', 'vegetable'], ['食用油', 15, '毫升', 'pantry'], ['淀粉', 5, '克', 'staple']
    ]),
    dish('teriyaki-salmon', '照烧三文鱼', '鱼虾水产', 20, '三文鱼边缘煎香，再用甜咸照烧汁收亮表面。', ['照烧鲑鱼', '照烧三文鱼排'], ['seafood'], [
      ['三文鱼', 300, '克', 'protein'], ['西兰花', 100, '克', 'vegetable'], ['生抽', 20, '毫升', 'pantry'], ['蜂蜜', 15, '克', 'pantry'], ['姜', 5, '克', 'vegetable'], ['料酒', 10, '毫升', 'pantry'], ['食用油', 10, '毫升', 'pantry']
    ]),
    dish('potato-shreds', '酸辣土豆丝', '清爽素菜', 15, '土豆丝保持脆口，醋香和一点辣味让米饭更开胃。', ['醋溜土豆丝', '酸辣土豆'], ['vegetable', 'regional', 'spicy'], [
      ['土豆', 350, '克', 'vegetable'], ['青椒', 1, '个', 'vegetable'], ['蒜', 2, '瓣', 'vegetable'], ['香醋', 15, '毫升', 'pantry'], ['食用油', 15, '毫升', 'pantry'], ['干辣椒', 2, '个', 'pantry'], ['盐', 2, '克', 'pantry']
    ]),

    dish('kung-pao-chicken', '宫保鸡丁', '家常肉菜', 25, '鸡丁滑嫩，花生米酥脆，酸甜咸香里带一点辣。', ['宫爆鸡丁', '宫保鸡'], ['meat', 'regional', 'spicy'], [
      ['鸡腿肉', 300, '克', 'protein'], ['花生米', 50, '克', 'pantry'], ['黄瓜', 100, '克', 'vegetable'], ['干辣椒', 4, '个', 'pantry'], ['生抽', 15, '毫升', 'pantry'], ['香醋', 15, '毫升', 'pantry'], ['白糖', 10, '克', 'pantry'], ['料酒', 10, '毫升', 'pantry'], ['淀粉', 8, '克', 'staple'], ['食用油', 20, '毫升', 'pantry'], ['姜', 5, '克', 'vegetable'], ['蒜', 2, '瓣', 'vegetable']
    ]),
    dish('twice-cooked-pork', '回锅肉', '家常肉菜', 30, '五花肉切薄片煸香，配豆瓣酱和蒜苗，咸鲜有锅气。', ['川味回锅肉', '蒜苗回锅肉'], ['meat', 'regional', 'spicy'], [
      ['五花肉', 300, '克', 'protein'], ['蒜苗', 100, '克', 'vegetable'], ['豆瓣酱', 20, '克', 'pantry'], ['甜面酱', 10, '克', 'pantry'], ['生抽', 10, '毫升', 'pantry'], ['姜', 5, '克', 'vegetable'], ['料酒', 15, '毫升', 'pantry'], ['食用油', 10, '毫升', 'pantry']
    ]),
    dish('braised-pork', '湖南家常红烧肉', '家常肉菜', 50, '五花肉炖到软糯，带一点湖南家常辣味，酱汁浓亮下饭。', ['红烧肉', '家常红烧肉', '湘味红烧肉'], ['meat', 'regional', 'spicy'], [
      ['五花肉', 400, '克', 'protein'], ['冰糖', 15, '克', 'pantry'], ['生抽', 20, '毫升', 'pantry'], ['老抽', 8, '毫升', 'pantry'], ['料酒', 20, '毫升', 'pantry'], ['姜', 8, '克', 'vegetable'], ['干辣椒', 3, '个', 'pantry'], ['八角', 1, '个', 'pantry'], ['香叶', 2, '片', 'pantry']
    ]),
    dish('sweet-sour-ribs', '糖醋排骨', '家常肉菜', 45, '排骨裹上酸甜亮汁，边缘焦香，撒一点芝麻更提味。', ['糖醋小排', '酸甜排骨'], ['meat', 'regional'], [
      ['猪肋排', 400, '克', 'protein'], ['香醋', 30, '毫升', 'pantry'], ['白糖', 25, '克', 'pantry'], ['生抽', 15, '毫升', 'pantry'], ['料酒', 15, '毫升', 'pantry'], ['姜', 5, '克', 'vegetable'], ['食用油', 15, '毫升', 'pantry'], ['白芝麻', 3, '克', 'pantry']
    ]),
    dish('mushroom-chicken', '香菇焖鸡', '家常肉菜', 30, '鸡腿肉滑嫩，香菇吸足鸡汁，简单焖一锅就上桌。', ['香菇滑鸡', '香菇鸡'], ['meat'], [
      ['去骨鸡腿', 350, '克', 'protein'], ['鲜香菇', 180, '克', 'vegetable'], ['青椒', 1, '个', 'vegetable'], ['生抽', 15, '毫升', 'pantry'], ['蚝油', 10, '克', 'pantry'], ['料酒', 10, '毫升', 'pantry'], ['淀粉', 8, '克', 'staple'], ['姜', 5, '克', 'vegetable'], ['食用油', 15, '毫升', 'pantry']
    ]),
    dish('air-fryer-wings', '空气炸锅鸡翅中', '家常肉菜', 25, '鸡翅提前腌入味，用空气炸锅烤到边缘焦香。', ['空气炸锅鸡翅', '烤鸡翅中'], ['meat'], [
      ['鸡翅中', 400, '克', 'protein'], ['生抽', 20, '毫升', 'pantry'], ['蚝油', 15, '克', 'pantry'], ['料酒', 10, '毫升', 'pantry'], ['蜂蜜', 10, '克', 'pantry'], ['蒜', 3, '瓣', 'vegetable'], '黑胡椒'
    ]),
    dish('big-plate-chicken', '新疆大盘鸡', '家常肉菜', 45, '鸡肉、土豆和宽面吸住浓郁汤汁，一盘就有菜有主食。', ['大盘鸡', '大盘鸡皮带面'], ['meat', 'staple', 'regional', 'spicy'], [
      ['鸡腿', 500, '克', 'protein'], ['土豆', 300, '克', 'vegetable'], ['青椒', 1, '个', 'vegetable'], ['洋葱', 150, '克', 'vegetable'], ['宽面条', 200, '克', 'staple'], ['豆瓣酱', 20, '克', 'pantry'], ['干辣椒', 3, '个', 'pantry'], ['生抽', 15, '毫升', 'pantry'], ['啤酒', 250, '毫升', 'pantry'], ['姜', 8, '克', 'vegetable'], ['蒜', 4, '瓣', 'vegetable']
    ]),
    dish('black-pepper-beef', '黑椒牛柳', '家常肉菜', 20, '牛柳滑嫩，彩椒脆甜，黑胡椒汁一收就很下饭。', ['黑椒牛肉', '黑椒牛柳炒彩椒'], ['meat'], [
      ['牛里脊', 300, '克', 'protein'], ['彩椒', 150, '克', 'vegetable'], ['洋葱', 120, '克', 'vegetable'], ['黑胡椒碎', 3, '克', 'pantry'], ['生抽', 15, '毫升', 'pantry'], ['蚝油', 15, '克', 'pantry'], ['料酒', 10, '毫升', 'pantry'], ['淀粉', 8, '克', 'staple'], ['食用油', 20, '毫升', 'pantry']
    ]),
    dish('tomato-potato-beef', '西红柿土豆炖牛肉', '家常肉菜', 55, '牛肉炖软，土豆和番茄融进浓汁，属于慢慢等的一锅菜。', ['番茄土豆炖牛肉', '西红柿土豆牛腩'], ['meat'], [
      ['牛腩', 400, '克', 'protein'], ['番茄', 300, '克', 'vegetable'], ['土豆', 250, '克', 'vegetable'], ['胡萝卜', 100, '克', 'vegetable'], ['洋葱', 100, '克', 'vegetable'], ['生抽', 15, '毫升', 'pantry'], ['料酒', 15, '毫升', 'pantry'], ['姜', 8, '克', 'vegetable'], ['盐', 2, '克', 'pantry']
    ]),
    dish('boiled-beef', '水煮牛肉', '家常肉菜', 35, '牛肉片上浆煮嫩，最后浇热油激出辣椒和花椒香。', ['四川水煮牛肉', '麻辣牛肉片'], ['meat', 'regional', 'spicy'], [
      ['牛里脊', 300, '克', 'protein'], ['黄豆芽', 150, '克', 'vegetable'], ['莴笋', 150, '克', 'vegetable'], ['豆瓣酱', 25, '克', 'pantry'], ['干辣椒', 8, '克', 'pantry'], ['花椒', 3, '克', 'pantry'], ['蛋清', 1, '个', 'protein'], ['淀粉', 10, '克', 'staple'], ['生抽', 15, '毫升', 'pantry'], ['食用油', 35, '毫升', 'pantry'], ['蒜', 4, '瓣', 'vegetable']
    ]),
    dish('guizhou-chicken', '贵州辣子鸡', '家常肉菜', 40, '鸡肉炸到焦香，再与糍粑辣椒慢慢炒香，辣得厚实。', ['黔味辣子鸡', '贵州鸡'], ['meat', 'regional', 'spicy'], [
      ['鸡腿', 500, '克', 'protein'], ['糍粑辣椒', 50, '克', 'pantry'], ['蒜', 6, '瓣', 'vegetable'], ['姜', 10, '克', 'vegetable'], ['生抽', 15, '毫升', 'pantry'], ['料酒', 15, '毫升', 'pantry'], ['花椒', 2, '克', 'pantry'], ['食用油', 35, '毫升', 'pantry'], ['白糖', 5, '克', 'pantry']
    ]),
    dish('dry-fried-chicken', '干煸仔鸡', '家常肉菜', 35, '鸡块煸到外皮收紧，配姜蒜和辣椒，干香有嚼劲。', ['干煸鸡', '干煸鸡块'], ['meat', 'regional', 'spicy'], [
      ['仔鸡', 500, '克', 'protein'], ['青尖椒', 100, '克', 'vegetable'], ['干辣椒', 5, '个', 'pantry'], ['姜', 15, '克', 'vegetable'], ['蒜', 5, '瓣', 'vegetable'], ['生抽', 15, '毫升', 'pantry'], ['料酒', 15, '毫升', 'pantry'], ['花椒', 2, '克', 'pantry'], ['食用油', 25, '毫升', 'pantry']
    ]),
    dish('celery-pork', '香干芹菜炒肉', '家常肉菜', 20, '芹菜清香、香干柔韧，配一点肉丝就是快手家常味。', ['芹菜香干肉丝', '香干芹菜肉丝'], ['meat', 'egg-tofu'], [
      ['猪里脊', 200, '克', 'protein'], ['香干', 150, '克', 'protein'], ['芹菜', 200, '克', 'vegetable'], ['生抽', 15, '毫升', 'pantry'], ['料酒', 10, '毫升', 'pantry'], ['淀粉', 5, '克', 'staple'], ['蒜', 2, '瓣', 'vegetable'], ['食用油', 15, '毫升', 'pantry']
    ]),
    dish('dace-lettuce', '豆豉鲮鱼油麦菜', '家常肉菜', 15, '油麦菜大火快炒，豆豉鲮鱼撕碎后咸香入味。', ['鲮鱼油麦菜', '豆豉油麦菜'], ['meat', 'seafood'], [
      ['油麦菜', 350, '克', 'vegetable'], ['豆豉鲮鱼罐头', 100, '克', 'protein'], ['蒜', 3, '瓣', 'vegetable'], ['食用油', 10, '毫升', 'pantry']
    ]),
    dish('beer-duck', '啤酒鸭', '家常肉菜', 50, '鸭肉先煸香，再用啤酒慢慢焖到入味，浓香不腻。', ['家常啤酒鸭', '啤酒焖鸭'], ['meat', 'regional', 'spicy'], [
      ['鸭腿', 500, '克', 'protein'], ['啤酒', 330, '毫升', 'pantry'], ['青椒', 100, '克', 'vegetable'], ['姜', 10, '克', 'vegetable'], ['蒜', 4, '瓣', 'vegetable'], ['豆瓣酱', 15, '克', 'pantry'], ['生抽', 15, '毫升', 'pantry'], ['八角', 1, '个', 'pantry'], ['香叶', 2, '片', 'pantry']
    ]),
    dish('curry-beef', '咖喱肥牛', '家常肉菜', 20, '肥牛卷和土豆胡萝卜裹上咖喱，做法快也适合拌饭。', ['咖喱肥牛卷', '咖喱牛肉'], ['meat'], [
      ['肥牛卷', 300, '克', 'protein'], ['土豆', 200, '克', 'vegetable'], ['胡萝卜', 100, '克', 'vegetable'], ['洋葱', 150, '克', 'vegetable'], ['咖喱块', 50, '克', 'pantry'], ['食用油', 10, '毫升', 'pantry']
    ]),
    dish('winter-melon-pork', '冬瓜酿肉', '家常肉菜', 45, '冬瓜圈里填上肉馅，蒸熟后肉汁和瓜香融在一起。', ['酿冬瓜', '冬瓜蒸肉'], ['meat', 'egg-tofu', 'regional'], [
      ['冬瓜', 500, '克', 'vegetable'], ['猪肉馅', 250, '克', 'protein'], ['鸡蛋', 1, '枚', 'protein'], ['小葱', 2, '根', 'vegetable'], ['姜', 5, '克', 'vegetable'], ['生抽', 15, '毫升', 'pantry'], ['淀粉', 8, '克', 'staple'], ['香油', 5, '毫升', 'pantry'], ['盐', 2, '克', 'pantry']
    ]),

    dish('boiled-shrimp', '白灼虾', '鱼虾水产', 15, '鲜虾在姜葱水里刚熟就捞，配简单蘸汁吃原味。', ['白灼鲜虾', '水煮虾'], ['seafood', 'regional'], [
      ['鲜虾', 350, '克', 'protein'], ['姜', 10, '克', 'vegetable'], ['小葱', 2, '根', 'vegetable'], ['料酒', 15, '毫升', 'pantry'], ['生抽', 20, '毫升', 'pantry'], ['香醋', 5, '毫升', 'pantry'], ['香油', 5, '毫升', 'pantry']
    ]),
    dish('braised-prawns', '油焖大虾', '鱼虾水产', 25, '大虾煎出红油，再让姜蒜和少量糖醋汁裹住虾壳。', ['油焖虾', '油焖鲜虾'], ['seafood', 'regional'], [
      ['大虾', 400, '克', 'protein'], ['姜', 10, '克', 'vegetable'], ['葱', 1, '根', 'vegetable'], ['料酒', 15, '毫升', 'pantry'], ['生抽', 15, '毫升', 'pantry'], ['白糖', 10, '克', 'pantry'], ['香醋', 5, '毫升', 'pantry'], ['食用油', 25, '毫升', 'pantry']
    ]),
    dish('steamed-seabass', '清蒸鲈鱼', '鱼虾水产', 20, '鲈鱼蒸熟后铺葱丝，浇热油和蒸鱼豉油，鲜嫩少负担。', ['清蒸鱼', '粤式清蒸鲈鱼'], ['seafood', 'regional'], [
      ['鲈鱼', 1, '条（约600克）', 'protein'], ['小葱', 3, '根', 'vegetable'], ['姜', 15, '克', 'vegetable'], ['蒸鱼豉油', 25, '毫升', 'pantry'], ['料酒', 15, '毫升', 'pantry'], ['食用油', 20, '毫升', 'pantry']
    ]),
    dish('scallion-mandarin-fish', '葱油桂鱼', '鱼虾水产', 25, '桂鱼蒸熟，葱油趁热浇出香气，保留细嫩鱼肉。', ['葱油鳜鱼', '葱香桂鱼'], ['seafood', 'regional'], [
      ['桂鱼', 1, '条（约600克）', 'protein'], ['小葱', 60, '克', 'vegetable'], ['姜', 10, '克', 'vegetable'], ['蒸鱼豉油', 20, '毫升', 'pantry'], ['料酒', 10, '毫升', 'pantry'], ['食用油', 35, '毫升', 'pantry'], ['盐', 2, '克', 'pantry']
    ]),

    dish('di-san-xian', '地三鲜', '清爽素菜', 25, '土豆、茄子和青椒分别煎香，再裹上薄薄蒜香酱汁。', ['东北地三鲜', '地三鲜蔬菜'], ['vegetable', 'regional'], [
      ['土豆', 200, '克', 'vegetable'], ['茄子', 200, '克', 'vegetable'], ['青椒', 100, '克', 'vegetable'], ['蒜', 3, '瓣', 'vegetable'], ['生抽', 15, '毫升', 'pantry'], ['白糖', 5, '克', 'pantry'], ['淀粉', 5, '克', 'staple'], ['食用油', 30, '毫升', 'pantry']
    ]),
    dish('dry-pot-cauliflower', '干锅花菜', '清爽素菜', 25, '花菜煸出焦边，蒜香和干辣椒提味，做成无肉家常版。', ['干煸花菜', '干锅有机花菜'], ['vegetable', 'regional', 'spicy'], [
      ['花菜', 400, '克', 'vegetable'], ['干辣椒', 3, '个', 'pantry'], ['蒜', 4, '瓣', 'vegetable'], ['生抽', 15, '毫升', 'pantry'], ['白糖', 3, '克', 'pantry'], ['食用油', 25, '毫升', 'pantry']
    ]),
    dish('hand-torn-cabbage', '手撕包菜', '家常肉菜', 15, '五花肉煸香，再下包菜大火快炒，脆甜里带一点焦香。', ['手撕圆白菜', '炝炒包菜'], ['meat', 'regional', 'spicy'], [
      ['包菜', 400, '克', 'vegetable'], ['五花肉', 100, '克', 'protein'], ['干辣椒', 3, '个', 'pantry'], ['蒜', 3, '瓣', 'vegetable'], ['生抽', 15, '毫升', 'pantry'], ['香醋', 10, '毫升', 'pantry'], ['食用油', 20, '毫升', 'pantry'], ['盐', 2, '克', 'pantry']
    ]),
    dish('salt-pepper-corn', '椒盐玉米', '清爽素菜', 20, '甜玉米粒煎到微焦，椒盐和葱花让每一勺都很香。', ['椒盐甜玉米', '椒盐玉米粒'], ['vegetable'], [
      ['甜玉米粒', 350, '克', 'vegetable'], ['青椒', 50, '克', 'vegetable'], ['椒盐', 3, '克', 'pantry'], ['淀粉', 20, '克', 'staple'], ['食用油', 25, '毫升', 'pantry'], ['小葱', 1, '根', 'vegetable']
    ]),
    dish('lotus-root-cubes', '小炒藕丁', '清爽素菜', 20, '藕丁炒到脆爽，配青红椒和少量香醋，越嚼越香。', ['酸辣藕丁', '炒莲藕丁'], ['vegetable', 'regional', 'spicy'], [
      ['莲藕', 350, '克', 'vegetable'], ['青红椒', 100, '克', 'vegetable'], ['干辣椒', 2, '个', 'pantry'], ['蒜', 3, '瓣', 'vegetable'], ['香醋', 10, '毫升', 'pantry'], ['生抽', 10, '毫升', 'pantry'], ['食用油', 20, '毫升', 'pantry'], ['盐', 2, '克', 'pantry']
    ]),
    dish('braised-winter-melon', '红烧冬瓜', '清爽素菜', 25, '冬瓜烧到半透明，表面裹上咸鲜薄汁，软而不烂。', ['酱烧冬瓜', '红烧冬瓜块'], ['vegetable'], [
      ['冬瓜', 500, '克', 'vegetable'], ['生抽', 15, '毫升', 'pantry'], ['老抽', 5, '毫升', 'pantry'], ['蒜', 3, '瓣', 'vegetable'], ['小葱', 1, '根', 'vegetable'], ['白糖', 5, '克', 'pantry'], ['食用油', 15, '毫升', 'pantry']
    ]),
    dish('wood-ear-salad', '凉拌木耳', '清爽素菜', 15, '泡发的木耳焯熟后拌蒜醋汁，爽脆又解腻。', ['醋拌木耳', '爽口木耳'], ['vegetable', 'regional', 'spicy'], [
      ['干木耳', 20, '克', 'vegetable'], ['黄瓜', 150, '克', 'vegetable'], ['蒜', 4, '瓣', 'vegetable'], ['小米椒', 1, '个', 'vegetable'], ['生抽', 20, '毫升', 'pantry'], ['香醋', 15, '毫升', 'pantry'], ['香油', 5, '毫升', 'pantry'], ['白糖', 3, '克', 'pantry'], ['盐', 2, '克', 'pantry']
    ]),
    dish('qianlong-cabbage', '乾隆白菜', '清爽素菜', 15, '嫩白菜叶拌上芝麻酱香醋汁，凉吃脆嫩又浓郁。', ['麻酱白菜', '乾隆凉拌白菜'], ['vegetable', 'regional'], [
      ['大白菜嫩叶', 350, '克', 'vegetable'], ['芝麻酱', 35, '克', 'pantry'], ['香醋', 25, '毫升', 'pantry'], ['生抽', 15, '毫升', 'pantry'], ['蜂蜜', 15, '克', 'pantry'], ['香油', 5, '毫升', 'pantry'], ['盐', 1, '克', 'pantry'], ['黑芝麻', 3, '克', 'pantry']
    ]),
    dish('tiger-peppers', '虎皮青椒', '清爽素菜', 20, '青椒煎出虎皮斑纹，再用蒜醋汁提香，软嫩带脆。', ['虎皮尖椒', '煎虎皮青椒'], ['vegetable', 'regional', 'spicy'], [
      ['青椒', 6, '个', 'vegetable'], ['蒜', 4, '瓣', 'vegetable'], ['生抽', 20, '毫升', 'pantry'], ['香醋', 10, '毫升', 'pantry'], ['白糖', 5, '克', 'pantry'], ['食用油', 20, '毫升', 'pantry'], ['盐', 1, '克', 'pantry']
    ]),
    dish('garlic-water-spinach', '蒜蓉空心菜', '清爽素菜', 15, '空心菜大火快炒，蒜末最后激香，翠绿又爽口。', ['蒜蓉通菜', '蒜香空心菜'], ['vegetable', 'regional'], [
      ['空心菜', 400, '克', 'vegetable'], ['蒜', 6, '瓣', 'vegetable'], ['食用油', 15, '毫升', 'pantry'], ['盐', 2, '克', 'pantry']
    ]),

    dish('onion-egg', '洋葱炒鸡蛋', '蛋与豆腐', 15, '洋葱炒到甜软，鸡蛋蓬松，简单调味也很下饭。', ['洋葱炒蛋', '圆葱炒鸡蛋'], ['egg-tofu'], [
      ['洋葱', 1, '个', 'vegetable'], ['鸡蛋', 3, '枚', 'protein'], ['生抽', 10, '毫升', 'pantry'], ['食用油', 15, '毫升', 'pantry'], ['盐', 1, '克', 'pantry']
    ]),
    dish('spinach-egg', '菠菜炒鸡蛋', '蛋与豆腐', 15, '菠菜焯水去涩，再和松软鸡蛋一起快炒。', ['菠菜炒蛋', '鸡蛋炒菠菜'], ['egg-tofu'], [
      ['菠菜', 300, '克', 'vegetable'], ['鸡蛋', 3, '枚', 'protein'], ['蒜', 2, '瓣', 'vegetable'], ['食用油', 15, '毫升', 'pantry'], ['盐', 2, '克', 'pantry']
    ]),
    dish('zucchini-egg', '西葫芦炒鸡蛋', '蛋与豆腐', 15, '西葫芦清甜软嫩，配金黄鸡蛋，简简单单一盘。', ['西葫芦炒蛋', '角瓜炒鸡蛋'], ['egg-tofu'], [
      ['西葫芦', 1, '根', 'vegetable'], ['鸡蛋', 3, '枚', 'protein'], ['小葱', 1, '根', 'vegetable'], ['食用油', 15, '毫升', 'pantry'], ['盐', 2, '克', 'pantry']
    ]),
    dish('silky-egg', '炒滑蛋', '蛋与豆腐', 10, '鸡蛋液小火推成柔嫩凝固块，奶香和蛋香都轻轻。', ['嫩滑炒蛋', '牛奶滑蛋'], ['egg-tofu'], [
      ['鸡蛋', 4, '枚', 'protein'], ['牛奶', 50, '毫升', 'staple'], ['黄油', 10, '克', 'pantry'], ['盐', 1, '克', 'pantry'], '黑胡椒'
    ]),
    dish('steamed-egg-custard', '鸡蛋羹', '蛋与豆腐', 20, '蛋液加温水蒸成细嫩固态蛋羹，不是汤，点生抽和香油即可。', ['蒸水蛋', '蒸鸡蛋羹'], ['egg-tofu'], [
      ['鸡蛋', 3, '枚', 'protein'], ['温水', 300, '毫升', 'pantry'], ['生抽', 10, '毫升', 'pantry'], ['香油', 5, '毫升', 'pantry'], ['小葱', 1, '根', 'vegetable'], ['盐', 1, '克', 'pantry']
    ]),
    dish('cabbage-egg-noodles', '包菜炒鸡蛋粉丝', '蛋与豆腐', 20, '包菜丝、鸡蛋和粉丝炒在一起，一盘有菜又有饱腹感。', ['包菜粉丝炒蛋', '包菜鸡蛋粉丝'], ['egg-tofu', 'staple'], [
      ['包菜', 250, '克', 'vegetable'], ['鸡蛋', 3, '枚', 'protein'], ['干粉丝', 80, '克', 'staple'], ['生抽', 15, '毫升', 'pantry'], ['蚝油', 10, '克', 'pantry'], ['蒜', 2, '瓣', 'vegetable'], ['食用油', 20, '毫升', 'pantry']
    ]),

    dish('bibimbap', '韩式拌饭', '主食小吃', 30, '米饭铺上蔬菜、鸡蛋和牛肉，吃前把辣酱和配料彻底拌匀。', ['韩国拌饭', '石锅拌饭'], ['meat', 'egg-tofu', 'staple', 'regional', 'spicy'], [
      ['大米', 200, '克', 'staple'], ['牛肉末', 150, '克', 'protein'], ['鸡蛋', 2, '枚', 'protein'], ['菠菜', 150, '克', 'vegetable'], ['胡萝卜', 100, '克', 'vegetable'], ['黄豆芽', 100, '克', 'vegetable'], ['鲜香菇', 80, '克', 'vegetable'], ['韩式辣酱', 30, '克', 'pantry'], ['生抽', 10, '毫升', 'pantry'], ['香油', 10, '毫升', 'pantry'], ['熟芝麻', 5, '克', 'pantry']
    ]),
    dish('shaanxi-noodles', '陕西油泼面', '主食小吃', 20, '宽面煮熟，铺蒜末辣椒面和葱花，热油一泼立刻拌开。', ['油泼面', '油泼扯面'], ['staple', 'regional', 'spicy'], [
      ['宽面条', 300, '克', 'staple'], ['小油菜', 150, '克', 'vegetable'], ['小葱', 2, '根', 'vegetable'], ['蒜', 4, '瓣', 'vegetable'], ['辣椒面', 8, '克', 'pantry'], ['生抽', 20, '毫升', 'pantry'], ['香醋', 15, '毫升', 'pantry'], ['食用油', 35, '毫升', 'pantry'], ['盐', 2, '克', 'pantry']
    ]),
    dish('henan-steamed-noodles', '河南蒸面条', '主食小吃', 35, '面条先蒸再与五花肉、豆角和汤汁拌匀，根根入味。', ['河南卤面', '蒸卤面'], ['meat', 'staple', 'regional'], [
      ['鲜面条', 300, '克', 'staple'], ['五花肉', 200, '克', 'protein'], ['豆角', 250, '克', 'vegetable'], ['黄豆芽', 150, '克', 'vegetable'], ['生抽', 20, '毫升', 'pantry'], ['老抽', 8, '毫升', 'pantry'], ['姜', 5, '克', 'vegetable'], ['食用油', 15, '毫升', 'pantry'], ['盐', 2, '克', 'pantry']
    ]),
    dish('gyudon', '日式肥牛丼饭', '主食小吃', 25, '洋葱和肥牛煮到入味，连同少量浓汁铺在热米饭上。', ['肥牛饭', '牛丼饭'], ['meat', 'staple', 'regional'], [
      ['肥牛卷', 300, '克', 'protein'], ['大米', 200, '克', 'staple'], ['洋葱', 200, '克', 'vegetable'], ['生抽', 25, '毫升', 'pantry'], ['味醂', 20, '毫升', 'pantry'], ['白糖', 8, '克', 'pantry'], ['姜', 5, '克', 'vegetable'], ['清水', 150, '毫升', 'pantry']
    ]),
    dish('ham-rice-ball', '火腿饭团', '主食小吃', 15, '温米饭拌火腿、玉米和海苔，捏成方便手拿的小饭团。', ['玉米火腿饭团', '海苔饭团'], ['meat', 'staple'], [
      ['大米', 200, '克', 'staple'], ['火腿', 100, '克', 'protein'], ['甜玉米粒', 80, '克', 'vegetable'], ['海苔碎', 5, '克', 'pantry'], ['生抽', 10, '毫升', 'pantry'], ['沙拉酱', 15, '克', 'pantry'], ['熟芝麻', 5, '克', 'pantry']
    ]),
    dish('fried-liangfen', '炒凉粉', '主食小吃', 20, '凉粉切块煎出热边，拌蒜汁、辣椒和葱花，软滑有锅气。', ['开封炒凉粉', '蒜香炒凉粉'], ['staple', 'regional', 'spicy'], [
      ['绿豆凉粉', 400, '克', 'staple'], ['蒜', 5, '瓣', 'vegetable'], ['小葱', 2, '根', 'vegetable'], ['豆瓣酱', 15, '克', 'pantry'], ['生抽', 15, '毫升', 'pantry'], ['香醋', 10, '毫升', 'pantry'], ['辣椒油', 10, '毫升', 'pantry'], ['食用油', 20, '毫升', 'pantry']
    ]),
    dish('lettuce-pancake', '莴笋叶煎饼', '主食小吃', 25, '莴笋叶切碎拌进蛋面糊，摊成小饼，清苦变得柔和。', ['莴笋菜饼', '蔬菜煎饼'], ['egg-tofu', 'staple'], [
      ['莴笋叶', 100, '克', 'vegetable'], ['鸡蛋', 2, '枚', 'protein'], ['面粉', 120, '克', 'staple'], ['清水', 120, '毫升', 'pantry'], ['小葱', 1, '根', 'vegetable'], ['食用油', 20, '毫升', 'pantry'], ['盐', 2, '克', 'pantry']
    ]),
    dish('sausage-claypot-rice', '微波炉腊肠煲仔饭', '主食小吃', 25, '微波炉也能做腊肠饭，焖好后加青菜和煲仔饭酱油。', ['腊肠饭', '快手煲仔饭'], ['meat', 'staple', 'regional'], [
      ['大米', 200, '克', 'staple'], ['广式腊肠', 2, '根', 'protein'], ['小油菜', 150, '克', 'vegetable'], ['鸡蛋', 1, '枚', 'protein'], ['生抽', 20, '毫升', 'pantry'], ['老抽', 5, '毫升', 'pantry'], ['香油', 5, '毫升', 'pantry'], ['白糖', 3, '克', 'pantry'], ['姜', 5, '克', 'vegetable']
    ]),
    dish('taro-candy', '反沙芋头', '简单甜品', 35, '芋头炸熟，裹上放凉后细细返白的糖霜，是小吃不是汤。', ['反沙香芋', '翻沙芋头'], ['staple', 'regional'], [
      ['荔浦芋头', 400, '克', 'staple'], ['白糖', 100, '克', 'pantry'], ['清水', 50, '毫升', 'pantry'], ['食用油', 60, '毫升', 'pantry']
    ]),
    dish('snow-crisp', '雪花酥', '简单甜品', 35, '棉花糖裹住饼干、坚果和果干，冷却后切块分享。', ['雪花酥饼干', '牛轧雪花酥'], ['staple'], [
      ['小圆饼干', 150, '克', 'staple'], ['棉花糖', 150, '克', 'pantry'], ['黄油', 40, '克', 'pantry'], ['奶粉', 50, '克', 'staple'], ['混合坚果', 80, '克', 'pantry'], ['蔓越莓干', 40, '克', 'pantry']
    ]),
    dish('herbal-jelly', '龟苓膏', '简单甜品', 20, '龟苓膏粉按包装比例加热凝固，冷藏后配少量蜂蜜吃。', ['蜂蜜龟苓膏', '自制龟苓膏'], ['staple', 'regional'], [
      ['龟苓膏粉', 50, '克', 'staple'], ['清水', 1000, '毫升', 'pantry'], ['蜂蜜', 20, '克', 'pantry']
    ]),

    dish('cola-wings', '可乐鸡翅', '家常肉菜', 30, '鸡翅焖到油亮软嫩，可乐的甜香里带一点咸鲜。', ['可乐鸡翅中'], ['meat'], [
      ['鸡翅中', 400, '克', 'protein'], ['可乐', 330, '毫升', 'pantry'], ['生抽', 15, '毫升', 'pantry'], ['姜', 5, '克', 'vegetable'], ['料酒', 10, '毫升', 'pantry'], ['食用油', 10, '毫升', 'pantry']
    ], { image: null }),
    dish('yellow-braised-chicken', '黄焖鸡', '家常肉菜', 35, '鸡块、土豆和香菇焖得入味，青椒最后下锅保持脆口。', ['黄焖鸡块'], ['meat', 'regional'], [
      ['鸡腿', 500, '克', 'protein'], ['土豆', 200, '克', 'vegetable'], ['鲜香菇', 120, '克', 'vegetable'], ['青椒', 80, '克', 'vegetable'], ['生抽', 20, '毫升', 'pantry'], ['蚝油', 15, '克', 'pantry'], ['姜', 8, '克', 'vegetable'], ['蒜', 4, '瓣', 'vegetable']
    ], { image: null }),
    dish('white-cut-chicken', '白切鸡', '家常肉菜', 40, '鸡肉浸熟后切件，蘸姜葱汁吃软嫩原味。', ['白斩鸡', '广式白切鸡'], ['meat', 'regional'], [
      ['鸡腿', 2, '只', 'protein'], ['姜', 15, '克', 'vegetable'], ['小葱', 2, '根', 'vegetable'], ['生抽', 20, '毫升', 'pantry'], ['香油', 5, '毫升', 'pantry'], ['盐', 3, '克', 'pantry']
    ], { image: null }),
    dish('mouthwatering-chicken', '口水鸡', '家常肉菜', 30, '鸡腿肉嫩、黄瓜清爽，红油料汁香辣又开胃。', ['川味口水鸡', '红油鸡'], ['meat', 'regional', 'spicy'], [
      ['鸡腿', 2, '只', 'protein'], ['黄瓜', 150, '克', 'vegetable'], ['生抽', 20, '毫升', 'pantry'], ['香醋', 10, '毫升', 'pantry'], ['辣椒油', 20, '毫升', 'pantry'], ['蒜', 4, '瓣', 'vegetable'], ['花椒粉', 2, '克', 'pantry'], ['白糖', 3, '克', 'pantry'], ['熟芝麻', 3, '克', 'pantry']
    ], { image: null }),
    dish('salt-baked-chicken', '盐焗鸡', '家常肉菜', 45, '盐焗鸡粉腌透鸡腿，焗熟后皮香肉嫩，手撕就能上桌。', ['盐焗鸡腿', '客家盐焗鸡'], ['meat', 'regional'], [
      ['鸡腿', 500, '克', 'protein'], ['盐焗鸡粉', 20, '克', 'pantry'], ['姜', 10, '克', 'vegetable'], ['小葱', 2, '根', 'vegetable'], ['食用油', 10, '毫升', 'pantry']
    ], { image: null }),
    dish('garlic-ribs', '蒜香排骨', '家常肉菜', 40, '排骨裹满蒜香，煎到边缘焦黄，肉嫩又多汁。', ['蒜蓉排骨', '蒜香猪排'], ['meat'], [
      ['猪肋排', 400, '克', 'protein'], ['蒜', 1, '头', 'vegetable'], ['生抽', 15, '毫升', 'pantry'], ['蚝油', 10, '克', 'pantry'], ['料酒', 10, '毫升', 'pantry'], ['淀粉', 8, '克', 'staple'], ['白糖', 3, '克', 'pantry'], ['食用油', 25, '毫升', 'pantry']
    ], { image: null }),
    dish('steamed-ribs-black-bean', '豉汁蒸排骨', '家常肉菜', 35, '排骨腌制后蒸得滑嫩，豆豉和蒜香渗进肉里。', ['豆豉蒸排骨', '广式蒸排骨'], ['meat', 'regional'], [
      ['猪肋排', 400, '克', 'protein'], ['豆豉', 20, '克', 'pantry'], ['蒜', 4, '瓣', 'vegetable'], ['生抽', 10, '毫升', 'pantry'], ['淀粉', 8, '克', 'staple'], ['食用油', 10, '毫升', 'pantry'], ['白糖', 3, '克', 'pantry']
    ], { image: null }),
    dish('braised-pork-trotter', '红烧猪蹄', '家常肉菜', 60, '猪蹄慢炖到软糯，酱色红亮，瘦肉和肉皮都入味。', ['红烧猪脚', '酱烧猪蹄'], ['meat'], [
      ['猪蹄', 500, '克', 'protein'], ['冰糖', 15, '克', 'pantry'], ['生抽', 20, '毫升', 'pantry'], ['老抽', 8, '毫升', 'pantry'], ['料酒', 20, '毫升', 'pantry'], ['姜', 10, '克', 'vegetable'], ['八角', 1, '个', 'pantry']
    ], { image: null }),
    dish('beijing-pork', '京酱肉丝', '家常肉菜', 25, '肉丝裹上甜面酱的浓香酱汁，配葱白一起吃更爽口。', ['京酱肉', '酱爆肉丝'], ['meat', 'regional'], [
      ['猪里脊', 300, '克', 'protein'], ['葱白', 100, '克', 'vegetable'], ['甜面酱', 30, '克', 'pantry'], ['生抽', 10, '毫升', 'pantry'], ['白糖', 8, '克', 'pantry'], ['料酒', 10, '毫升', 'pantry'], ['淀粉', 8, '克', 'staple'], ['食用油', 20, '毫升', 'pantry']
    ], { image: null }),
    dish('yuxiang-pork', '鱼香肉丝', '家常肉菜', 25, '肉丝滑嫩，木耳和彩椒脆口，酸甜咸辣层次齐全。', ['鱼香肉', '川味鱼香肉丝'], ['meat', 'regional', 'spicy'], [
      ['猪里脊', 250, '克', 'protein'], ['水发木耳', 80, '克', 'vegetable'], ['胡萝卜', 100, '克', 'vegetable'], ['青椒', 80, '克', 'vegetable'], ['泡椒', 15, '克', 'pantry'], ['豆瓣酱', 15, '克', 'pantry'], ['生抽', 10, '毫升', 'pantry'], ['香醋', 15, '毫升', 'pantry'], ['白糖', 10, '克', 'pantry'], ['蒜', 3, '瓣', 'vegetable'], ['淀粉', 8, '克', 'staple'], ['食用油', 20, '毫升', 'pantry']
    ], { image: null }),
    dish('cumin-beef', '孜然牛肉', '家常肉菜', 20, '牛肉大火快炒，孜然和洋葱香充分裹住肉片。', ['孜然牛柳', '孜然洋葱牛肉'], ['meat', 'spicy'], [
      ['牛里脊', 300, '克', 'protein'], ['洋葱', 150, '克', 'vegetable'], ['孜然粒', 5, '克', 'pantry'], ['辣椒粉', 3, '克', 'pantry'], ['生抽', 15, '毫升', 'pantry'], ['淀粉', 8, '克', 'staple'], ['食用油', 20, '毫升', 'pantry'], ['盐', 1, '克', 'pantry']
    ], { image: null }),
    dish('scallion-beef', '葱爆牛肉', '家常肉菜', 20, '牛肉片和大量大葱猛火快炒，葱香足、肉片嫩。', ['大葱炒牛肉', '葱香牛肉'], ['meat'], [
      ['牛里脊', 300, '克', 'protein'], ['大葱', 2, '根', 'vegetable'], ['生抽', 15, '毫升', 'pantry'], ['料酒', 10, '毫升', 'pantry'], ['淀粉', 8, '克', 'staple'], ['食用油', 20, '毫升', 'pantry'], ['白糖', 3, '克', 'pantry']
    ], { image: null }),
    dish('curry-chicken', '咖喱鸡块', '家常肉菜', 30, '鸡肉、土豆和胡萝卜裹上浓咖喱，留少量酱汁拌饭。', ['咖喱鸡', '家常咖喱鸡'], ['meat'], [
      ['鸡腿肉', 400, '克', 'protein'], ['土豆', 250, '克', 'vegetable'], ['胡萝卜', 120, '克', 'vegetable'], ['洋葱', 150, '克', 'vegetable'], ['咖喱块', 50, '克', 'pantry'], ['食用油', 10, '毫升', 'pantry'], ['清水', 250, '毫升', 'pantry']
    ], { image: null }),
    dish('braised-fish', '红烧鱼块', '鱼虾水产', 25, '鱼块煎定型后烧入味，酱香浓郁，鱼肉仍保持细嫩。', ['家常红烧鱼', '酱烧鱼块'], ['seafood'], [
      ['鲈鱼块', 400, '克', 'protein'], ['姜', 10, '克', 'vegetable'], ['小葱', 2, '根', 'vegetable'], ['生抽', 20, '毫升', 'pantry'], ['老抽', 5, '毫升', 'pantry'], ['料酒', 15, '毫升', 'pantry'], ['白糖', 5, '克', 'pantry'], ['食用油', 25, '毫升', 'pantry'], ['淀粉', 10, '克', 'staple']
    ], { image: null }),
    dish('sweet-sour-fish', '糖醋鱼块', '鱼虾水产', 30, '鱼块外酥里嫩，均匀裹上酸甜亮汁，趁热吃最香。', ['酸甜鱼块', '糖醋鱼片'], ['seafood'], [
      ['草鱼块', 400, '克', 'protein'], ['淀粉', 30, '克', 'staple'], ['香醋', 30, '毫升', 'pantry'], ['白糖', 25, '克', 'pantry'], ['番茄酱', 30, '克', 'pantry'], ['料酒', 10, '毫升', 'pantry'], ['姜', 5, '克', 'vegetable'], ['食用油', 40, '毫升', 'pantry']
    ], { image: null }),
    dish('pan-fried-hairtail', '香煎带鱼', '鱼虾水产', 25, '带鱼擦干后慢煎，两面金黄，边缘酥香而不腻。', ['干煎带鱼', '椒盐煎带鱼'], ['seafood'], [
      ['带鱼', 400, '克', 'protein'], ['姜', 10, '克', 'vegetable'], ['料酒', 15, '毫升', 'pantry'], ['淀粉', 20, '克', 'staple'], ['盐', 3, '克', 'pantry'], ['黑胡椒碎', 2, '克', 'pantry'], ['食用油', 25, '毫升', 'pantry']
    ], { image: null }),
    dish('garlic-vermicelli-shrimp', '蒜蓉粉丝蒸虾', '鱼虾水产', 25, '粉丝吸住虾汁和蒜香，鲜虾蒸到刚熟，软嫩弹牙。', ['蒜蓉粉丝虾', '粉丝蒸大虾'], ['seafood', 'staple', 'regional'], [
      ['鲜虾', 300, '克', 'protein'], ['干粉丝', 80, '克', 'staple'], ['蒜', 1, '头', 'vegetable'], ['生抽', 20, '毫升', 'pantry'], ['食用油', 20, '毫升', 'pantry'], ['小葱', 1, '根', 'vegetable']
    ], { image: null }),
    dish('spicy-shrimp', '香辣虾', '鱼虾水产', 25, '鲜虾煎到酥香，与土豆和芹菜炒匀，麻辣下饭。', ['麻辣大虾', '干锅香辣虾'], ['seafood', 'regional', 'spicy'], [
      ['鲜虾', 400, '克', 'protein'], ['土豆', 200, '克', 'vegetable'], ['芹菜', 100, '克', 'vegetable'], ['干辣椒', 5, '个', 'pantry'], ['花椒', 2, '克', 'pantry'], ['豆瓣酱', 20, '克', 'pantry'], ['姜', 5, '克', 'vegetable'], ['蒜', 4, '瓣', 'vegetable'], ['食用油', 30, '毫升', 'pantry']
    ], { image: null }),
    dish('celery-squid', '芹菜炒鱿鱼', '鱼虾水产', 20, '鱿鱼切成花刀快速炒熟，芹菜脆嫩，整盘清爽鲜香。', ['西芹鱿鱼', '鱿鱼炒芹菜'], ['seafood'], [
      ['鱿鱼', 300, '克', 'protein'], ['芹菜', 200, '克', 'vegetable'], ['红椒', 50, '克', 'vegetable'], ['姜', 5, '克', 'vegetable'], ['料酒', 10, '毫升', 'pantry'], ['生抽', 10, '毫升', 'pantry'], ['食用油', 15, '毫升', 'pantry'], ['盐', 1, '克', 'pantry']
    ], { image: null }),
    dish('black-bean-clams', '豉汁炒花甲', '鱼虾水产', 20, '花甲吐沙后炒到刚刚开口，豉汁和蒜香裹住贝肉，鲜辣适口。', ['豆豉炒花蛤', '辣炒花甲'], ['seafood', 'regional', 'spicy'], [
      ['花蛤', 500, '克', 'protein'], ['豆豉', 15, '克', 'pantry'], ['蒜', 5, '瓣', 'vegetable'], ['姜', 5, '克', 'vegetable'], ['小米椒', 2, '个', 'vegetable'], ['生抽', 10, '毫升', 'pantry'], ['料酒', 15, '毫升', 'pantry'], ['食用油', 20, '毫升', 'pantry'], ['小葱', 1, '根', 'vegetable']
    ], { image: null }),
    dish('shrimp-egg', '虾仁炒蛋', '蛋与豆腐', 15, '鸡蛋蓬松软嫩，虾仁鲜甜弹牙，十几分钟就能上桌。', ['虾仁滑蛋', '鲜虾炒蛋'], ['seafood', 'egg-tofu'], [
      ['虾仁', 200, '克', 'protein'], ['鸡蛋', 4, '枚', 'protein'], ['牛奶', 30, '毫升', 'staple'], ['小葱', 1, '根', 'vegetable'], ['食用油', 15, '毫升', 'pantry'], ['盐', 2, '克', 'pantry']
    ], { image: null }),
    dish('braised-tofu', '红烧豆腐', '蛋与豆腐', 20, '豆腐煎出金黄表面，吸收咸鲜酱汁，外香里嫩。', ['酱烧豆腐', '家常红烧豆腐'], ['egg-tofu'], [
      ['北豆腐', 400, '克', 'protein'], ['青蒜', 50, '克', 'vegetable'], ['生抽', 20, '毫升', 'pantry'], ['老抽', 5, '毫升', 'pantry'], ['蚝油', 10, '克', 'pantry'], ['白糖', 3, '克', 'pantry'], ['淀粉', 5, '克', 'staple'], ['食用油', 15, '毫升', 'pantry']
    ], { image: null }),
    dish('home-style-tofu', '家常豆腐', '蛋与豆腐', 25, '煎香豆腐配五花肉、木耳和青椒，酱香浓郁又下饭。', ['五花肉家常豆腐', '川味家常豆腐'], ['meat', 'egg-tofu', 'regional', 'spicy'], [
      ['北豆腐', 400, '克', 'protein'], ['五花肉', 100, '克', 'protein'], ['青椒', 80, '克', 'vegetable'], ['水发木耳', 80, '克', 'vegetable'], ['豆瓣酱', 15, '克', 'pantry'], ['生抽', 10, '毫升', 'pantry'], ['蒜', 3, '瓣', 'vegetable'], ['食用油', 20, '毫升', 'pantry']
    ], { image: null }),
    dish('tomato-tofu', '番茄烧豆腐', '蛋与豆腐', 20, '番茄炒成软烂茄汁，豆腐轻轻烧入味，酸甜清爽。', ['茄汁豆腐', '番茄豆腐'], ['egg-tofu', 'vegetable'], [
      ['嫩豆腐', 400, '克', 'protein'], ['番茄', 2, '个', 'vegetable'], ['小葱', 1, '根', 'vegetable'], ['生抽', 10, '毫升', 'pantry'], ['白糖', 5, '克', 'pantry'], ['食用油', 15, '毫升', 'pantry'], ['盐', 2, '克', 'pantry']
    ], { image: null }),
    dish('preserved-egg-tofu', '皮蛋拌豆腐', '蛋与豆腐', 15, '嫩豆腐配皮蛋丁，浇上醋香酱汁，凉滑又清爽。', ['皮蛋豆腐', '凉拌皮蛋豆腐'], ['egg-tofu'], [
      ['内酯豆腐', 300, '克', 'protein'], ['皮蛋', 2, '枚', 'protein'], ['榨菜', 20, '克', 'pantry'], ['生抽', 15, '毫升', 'pantry'], ['香醋', 10, '毫升', 'pantry'], ['香油', 5, '毫升', 'pantry'], ['小葱', 1, '根', 'vegetable']
    ], { image: null }),
    dish('yuxiang-eggplant', '鱼香茄子', '清爽素菜', 25, '茄子软糯入味，鱼香汁酸甜微辣，少量肉末更添香。', ['鱼香茄条', '川味鱼香茄子'], ['meat', 'vegetable', 'regional', 'spicy'], [
      ['茄子', 400, '克', 'vegetable'], ['猪肉末', 80, '克', 'protein'], ['豆瓣酱', 15, '克', 'pantry'], ['泡椒', 10, '克', 'pantry'], ['生抽', 10, '毫升', 'pantry'], ['香醋', 15, '毫升', 'pantry'], ['白糖', 10, '克', 'pantry'], ['蒜', 4, '瓣', 'vegetable'], ['淀粉', 5, '克', 'staple'], ['食用油', 25, '毫升', 'pantry']
    ], { image: null }),
    dish('garlic-eggplant', '蒜蓉茄子', '清爽素菜', 20, '茄子蒸到软绵，铺蒜香料汁，入味又不显油腻。', ['蒜蓉蒸茄子', '凉拌蒜蓉茄子'], ['vegetable'], [
      ['茄子', 400, '克', 'vegetable'], ['蒜', 8, '瓣', 'vegetable'], ['生抽', 20, '毫升', 'pantry'], ['香醋', 10, '毫升', 'pantry'], ['香油', 5, '毫升', 'pantry'], ['小米椒', 1, '个', 'vegetable'], ['白糖', 3, '克', 'pantry']
    ], { image: null }),
    dish('vinegar-cabbage', '醋溜白菜', '清爽素菜', 15, '白菜梗脆、菜叶软，酸香里带一点微辣，爽快下饭。', ['酸辣白菜', '醋熘白菜'], ['vegetable', 'spicy'], [
      ['大白菜', 400, '克', 'vegetable'], ['干辣椒', 2, '个', 'pantry'], ['蒜', 3, '瓣', 'vegetable'], ['香醋', 20, '毫升', 'pantry'], ['生抽', 10, '毫升', 'pantry'], ['白糖', 3, '克', 'pantry'], ['食用油', 15, '毫升', 'pantry'], ['盐', 1, '克', 'pantry']
    ], { image: null }),
    dish('garlic-broccoli', '蒜蓉西兰花', '清爽素菜', 15, '西兰花焯到脆嫩，再用蒜香蚝油汁拌匀，简单清鲜。', ['蒜蓉西蓝花', '蒜香西兰花'], ['vegetable'], [
      ['西兰花', 400, '克', 'vegetable'], ['蒜', 6, '瓣', 'vegetable'], ['蚝油', 10, '克', 'pantry'], ['食用油', 15, '毫升', 'pantry'], ['盐', 2, '克', 'pantry']
    ], { image: null }),
    dish('dry-fried-green-beans', '干煸四季豆', '清爽素菜', 25, '四季豆煸到表皮起皱，与肉末、芽菜和辣椒炒得干香。', ['干煸豆角', '芽菜肉末四季豆'], ['meat', 'vegetable', 'regional', 'spicy'], [
      ['四季豆', 350, '克', 'vegetable'], ['猪肉末', 80, '克', 'protein'], ['芽菜', 20, '克', 'pantry'], ['干辣椒', 4, '个', 'pantry'], ['花椒', 2, '克', 'pantry'], ['蒜', 3, '瓣', 'vegetable'], ['生抽', 10, '毫升', 'pantry'], ['食用油', 25, '毫升', 'pantry']
    ], { image: null }),
    dish('oyster-lettuce', '蚝油生菜', '清爽素菜', 10, '生菜快速焯熟，浇上蒜香蚝油薄汁，翠绿爽口。', ['蚝油蒜蓉生菜', '蒜香蚝油生菜'], ['vegetable', 'regional'], [
      ['生菜', 350, '克', 'vegetable'], ['蒜', 4, '瓣', 'vegetable'], ['蚝油', 20, '克', 'pantry'], ['生抽', 10, '毫升', 'pantry'], ['白糖', 2, '克', 'pantry'], ['食用油', 10, '毫升', 'pantry'], ['淀粉', 3, '克', 'staple'], ['清水', 50, '毫升', 'pantry']
    ], { image: null }),
    dish('garlic-spinach', '蒜蓉菠菜', '清爽素菜', 12, '菠菜快火炒熟，蒜香提味，少油少盐也清香。', ['蒜蓉炒菠菜', '清炒菠菜'], ['vegetable'], [
      ['菠菜', 400, '克', 'vegetable'], ['蒜', 6, '瓣', 'vegetable'], ['食用油', 15, '毫升', 'pantry'], ['盐', 2, '克', 'pantry']
    ], { image: null }),
    dish('smashed-cucumber', '拍黄瓜', '清爽素菜', 10, '黄瓜拍裂后切段，拌蒜醋和少量辣油，脆嫩解腻。', ['凉拌拍黄瓜', '刀拍黄瓜'], ['vegetable', 'spicy'], [
      ['黄瓜', 2, '根', 'vegetable'], ['蒜', 4, '瓣', 'vegetable'], ['生抽', 15, '毫升', 'pantry'], ['香醋', 15, '毫升', 'pantry'], ['香油', 5, '毫升', 'pantry'], ['辣椒油', 5, '毫升', 'pantry'], ['白糖', 3, '克', 'pantry'], ['盐', 1, '克', 'pantry']
    ], { image: null }),
    dish('spinach-glass-noodle-salad', '凉拌菠菜粉丝', '清爽素菜', 15, '菠菜和粉丝分别焯熟，拌上蒜醋汁，滑嫩又爽口。', ['菠菜拌粉丝', '菠菜粉丝凉菜'], ['vegetable', 'staple'], [
      ['菠菜', 300, '克', 'vegetable'], ['干粉丝', 80, '克', 'staple'], ['蒜', 4, '瓣', 'vegetable'], ['生抽', 20, '毫升', 'pantry'], ['香醋', 15, '毫升', 'pantry'], ['香油', 5, '毫升', 'pantry'], ['白糖', 3, '克', 'pantry']
    ], { image: null }),
    dish('vinegar-bean-sprouts', '醋溜豆芽', '清爽素菜', 10, '豆芽大火快炒留住脆感，起锅前淋香醋，酸香清爽。', ['酸辣绿豆芽', '醋熘豆芽'], ['vegetable', 'spicy'], [
      ['绿豆芽', 350, '克', 'vegetable'], ['韭菜', 50, '克', 'vegetable'], ['干辣椒', 2, '个', 'pantry'], ['香醋', 15, '毫升', 'pantry'], ['食用油', 15, '毫升', 'pantry'], ['盐', 2, '克', 'pantry']
    ], { image: null }),
    dish('king-oyster-mushroom-stirfry', '素炒杏鲍菇', '清爽素菜', 15, '杏鲍菇煎出焦边，与青椒快炒，口感柔韧有菌香。', ['青椒杏鲍菇', '蚝油杏鲍菇'], ['vegetable'], [
      ['杏鲍菇', 350, '克', 'vegetable'], ['青椒', 100, '克', 'vegetable'], ['蒜', 3, '瓣', 'vegetable'], ['生抽', 15, '毫升', 'pantry'], ['蚝油', 10, '克', 'pantry'], ['食用油', 15, '毫升', 'pantry'], ['黑胡椒碎', 1, '克', 'pantry']
    ], { image: null }),
    dish('steamed-pumpkin', '清蒸南瓜', '清爽素菜', 20, '南瓜与红枣同蒸到软糯，保留自然甜香，热吃凉吃都合适。', ['红枣蒸南瓜', '枸杞蒸南瓜'], ['vegetable'], [
      ['南瓜', 400, '克', 'vegetable'], ['红枣', 6, '枚', 'vegetable'], ['枸杞', 5, '克', 'vegetable'], ['白糖', 10, '克', 'pantry']
    ], { image: null }),
    dish('chive-egg', '韭菜炒蛋', '蛋与豆腐', 15, '韭菜后下锅保持嫩绿，鸡蛋松软，香气直接又家常。', ['韭菜炒鸡蛋', '韭菜鸡蛋'], ['egg-tofu'], [
      ['韭菜', 200, '克', 'vegetable'], ['鸡蛋', 4, '枚', 'protein'], ['食用油', 15, '毫升', 'pantry'], ['盐', 2, '克', 'pantry']
    ], { image: null }),
    dish('fried-rice-egg', '蛋炒饭', '主食小吃', 15, '隔夜米饭炒到粒粒分明，裹上蛋香、葱香和胡萝卜丁。', ['鸡蛋炒饭', '黄金蛋炒饭'], ['egg-tofu', 'staple'], [
      ['隔夜米饭', 350, '克', 'staple'], ['鸡蛋', 3, '枚', 'protein'], ['胡萝卜', 80, '克', 'vegetable'], ['小葱', 2, '根', 'vegetable'], ['食用油', 20, '毫升', 'pantry'], ['生抽', 10, '毫升', 'pantry'], ['盐', 1, '克', 'pantry']
    ], { image: null }),
    dish('scallion-noodles', '葱油拌面', '主食小吃', 15, '小葱慢熬出葱油，与生抽和糖拌开，面条咸香油润。', ['上海葱油面', '葱油面'], ['staple', 'regional'], [
      ['鲜面条', 300, '克', 'staple'], ['小葱', 4, '根', 'vegetable'], ['生抽', 30, '毫升', 'pantry'], ['老抽', 10, '毫升', 'pantry'], ['白糖', 8, '克', 'pantry'], ['食用油', 40, '毫升', 'pantry']
    ], { image: null }),
    dish('tomato-egg-noodles', '番茄鸡蛋拌面', '主食小吃', 20, '番茄炒出少量浓汁，与鸡蛋一起拌面，酸甜又不带汤。', ['西红柿鸡蛋拌面', '番茄鸡蛋干拌面'], ['egg-tofu', 'staple'], [
      ['鲜面条', 300, '克', 'staple'], ['番茄', 2, '个', 'vegetable'], ['鸡蛋', 3, '枚', 'protein'], ['小葱', 1, '根', 'vegetable'], ['生抽', 10, '毫升', 'pantry'], ['食用油', 20, '毫升', 'pantry'], ['盐', 2, '克', 'pantry']
    ], { image: null }),
    dish('fried-dumplings', '煎饺', '主食小吃', 20, '饺子底部煎到金黄酥脆，加少量水焖熟，馅香汁足。', ['生煎饺子', '香脆煎饺'], ['meat', 'staple'], [
      ['白菜猪肉水饺', 16, '只', 'staple'], ['食用油', 15, '毫升', 'pantry'], ['清水', 80, '毫升', 'pantry'], ['熟芝麻', 3, '克', 'pantry'], ['小葱', 1, '根', 'vegetable']
    ], { image: null }),
    dish('beef-chow-fun', '干炒牛河', '主食小吃', 20, '河粉与牛肉、豆芽快火炒匀，酱香足而盘底少油。', ['干炒牛肉河粉', '粤式牛河'], ['meat', 'staple', 'regional'], [
      ['河粉', 400, '克', 'staple'], ['牛肉', 200, '克', 'protein'], ['黄豆芽', 100, '克', 'vegetable'], ['韭菜', 50, '克', 'vegetable'], ['生抽', 20, '毫升', 'pantry'], ['老抽', 5, '毫升', 'pantry'], ['食用油', 20, '毫升', 'pantry'], ['淀粉', 5, '克', 'staple']
    ], { image: null }),
    dish('scallion-egg-pancake', '葱花鸡蛋饼', '主食小吃', 20, '鸡蛋面糊摊成薄饼，葱香清淡，边缘微脆内里柔软。', ['鸡蛋葱花饼', '香葱鸡蛋饼'], ['egg-tofu', 'staple'], [
      ['面粉', 150, '克', 'staple'], ['鸡蛋', 3, '枚', 'protein'], ['小葱', 2, '根', 'vegetable'], ['清水', 200, '毫升', 'pantry'], ['食用油', 20, '毫升', 'pantry'], ['盐', 2, '克', 'pantry']
    ], { image: null }),

    hotpot('sukiyaki', '寿喜锅', 35, '牛肉、豆腐和蔬菜围在一口锅里，蘸汁慢慢涮着吃。', ['日式寿喜锅', '寿喜烧'], ['meat', 'egg-tofu', 'regional'], [
      ['牛肉片', 300, '克', 'protein'], ['嫩豆腐', 300, '克', 'protein'], ['娃娃菜', 1, '棵', 'vegetable'], ['鲜香菇', 100, '克', 'vegetable'], ['金针菇', 150, '克', 'vegetable'], ['魔芋丝', 200, '克', 'staple'], ['寿喜烧汁', 100, '毫升', 'pantry'], ['大葱', 1, '根', 'vegetable']
    ], { image: '../shared/catalog/hotpot-ingredients.webp' }),
    hotpot('tomato-beef-pot', '番茄肥牛锅', 30, '番茄锅底煮肥牛、豆腐和蔬菜，重点吃锅里料。', ['番茄牛肉锅', '茄汁肥牛锅'], ['meat', 'egg-tofu'], [
      ['肥牛卷', 300, '克', 'protein'], ['番茄', 3, '个', 'vegetable'], ['娃娃菜', 1, '棵', 'vegetable'], ['金针菇', 150, '克', 'vegetable'], ['嫩豆腐', 300, '克', 'protein'], ['土豆', 1, '个', 'vegetable'], ['姜', 5, '克', 'vegetable'], ['蒜', 3, '瓣', 'vegetable'], ['盐', 2, '克', 'pantry']
    ]),
    hotpot('army-stew', '韩式部队锅', 30, '年糕、拉面和芝士与午餐肉同煮，热乎又有饱足感。', ['部队火锅', '韩国部队锅'], ['meat', 'egg-tofu', 'staple', 'regional', 'spicy'], [
      ['午餐肉', 200, '克', 'protein'], ['小香肠', 150, '克', 'protein'], ['年糕', 200, '克', 'staple'], ['辛拉面', 1, '包', 'staple'], ['芝士片', 2, '片', 'staple'], ['韩式辣酱', 30, '克', 'pantry'], ['洋葱', 1, '个', 'vegetable'], ['娃娃菜', 1, '棵', 'vegetable'], ['嫩豆腐', 200, '克', 'protein'], ['大葱', 1, '根', 'vegetable']
    ]),
    hotpot('coconut-chicken', '椰子鸡火锅', 35, '椰子水煮鸡肉和玉米，再慢慢涮蔬菜，配沙姜青柠蘸料。', ['海南椰子鸡', '椰青鸡锅'], ['meat', 'regional'], [
      ['鸡腿', 2, '只', 'protein'], ['椰青', 2, '个', 'vegetable'], ['玉米', 1, '根', 'vegetable'], ['娃娃菜', 1, '棵', 'vegetable'], ['鲜香菇', 100, '克', 'vegetable'], ['嫩豆腐', 200, '克', 'protein'], ['沙姜', 15, '克', 'vegetable'], ['青柠', 1, '个', 'vegetable'], ['盐', 2, '克', 'pantry']
    ], { image: '../shared/catalog/hotpot-ingredients.webp' }),
    hotpot('tom-yum-pot', '冬阴功海鲜锅', 30, '香茅、青柠和海鲜煮出酸鲜香气，边煮边夹虾和鱿鱼。', ['泰式冬阴功锅', '冬阴功锅'], ['seafood', 'regional', 'spicy'], [
      ['鲜虾', 250, '克', 'protein'], ['鱿鱼', 200, '克', 'protein'], ['草菇', 150, '克', 'vegetable'], ['番茄', 2, '个', 'vegetable'], ['香茅', 1, '根', 'vegetable'], ['青柠', 1, '个', 'vegetable'], ['冬阴功酱', 35, '克', 'pantry'], ['椰浆', 100, '毫升', 'pantry'], ['娃娃菜', 1, '棵', 'vegetable'], ['柠檬叶', 3, '片', 'pantry']
    ]),
    hotpot('spicy-hotpot', '牛油麻辣火锅', 35, '牛肉、毛肚和脆藕涮牛油辣锅，辣度按底料比例调整。', ['麻辣火锅', '重庆牛油火锅'], ['meat', 'egg-tofu', 'regional', 'spicy'], [
      ['肥牛卷', 250, '克', 'protein'], ['毛肚', 200, '克', 'protein'], ['午餐肉', 150, '克', 'protein'], ['莲藕', 1, '节', 'vegetable'], ['土豆', 1, '个', 'vegetable'], ['娃娃菜', 1, '棵', 'vegetable'], ['嫩豆腐', 300, '克', 'protein'], ['火锅底料', 80, '克', 'pantry'], ['蒜', 1, '头', 'vegetable'], ['香油', 30, '毫升', 'pantry']
    ], { image: '../shared/catalog/hotpot-ingredients.webp' }),
    hotpot('chaoshan-beef-pot', '潮汕牛肉火锅', 30, '清汤锅底突出牛肉本味，鲜切不同部位分批涮，配沙茶酱。', ['潮汕牛肉锅', '鲜牛肉火锅'], ['meat', 'regional'], [
      ['鲜切牛肉', 400, '克', 'protein'], ['牛肉丸', 200, '克', 'protein'], ['白萝卜', 250, '克', 'vegetable'], ['玉米', 1, '根', 'vegetable'], ['生菜', 200, '克', 'vegetable'], ['潮汕粿条', 250, '克', 'staple'], ['沙茶酱', 40, '克', 'pantry'], ['芹菜粒', 20, '克', 'vegetable'], ['南姜', 10, '克', 'vegetable']
    ], { image: null, art: 'soup' }),
    hotpot('mushroom-vegetable-pot', '菌菇蔬菜锅', 25, '多种菌菇和时令蔬菜分别涮熟，做成不涮肉也丰富的一锅。', ['菌汤蔬菜锅', '素食菌菇锅'], ['vegetable', 'egg-tofu'], [
      ['鲜香菇', 100, '克', 'vegetable'], ['口蘑', 150, '克', 'vegetable'], ['金针菇', 150, '克', 'vegetable'], ['海鲜菇', 150, '克', 'vegetable'], ['娃娃菜', 1, '棵', 'vegetable'], ['茼蒿', 200, '克', 'vegetable'], ['冻豆腐', 200, '克', 'protein'], ['玉米', 1, '根', 'vegetable'], ['粉丝', 100, '克', 'staple'], ['干香菇', 10, '克', 'vegetable'], ['盐', 2, '克', 'pantry']
    ], { image: null, art: 'soup' }),
    hotpot('sour-cabbage-pork-pot', '酸菜白肉锅', 40, '酸菜和五花肉慢煮出味，再下冻豆腐与粉丝，重点吃菜和肉。', ['东北酸菜白肉锅', '酸菜五花肉锅'], ['meat', 'egg-tofu', 'regional'], [
      ['五花肉', 300, '克', 'protein'], ['东北酸菜', 350, '克', 'vegetable'], ['冻豆腐', 250, '克', 'protein'], ['红薯粉条', 120, '克', 'staple'], ['娃娃菜', 1, '棵', 'vegetable'], ['姜', 10, '克', 'vegetable'], ['八角', 1, '个', 'pantry'], ['白胡椒粉', 2, '克', 'pantry'], ['盐', 2, '克', 'pantry']
    ], { image: null, art: 'soup' }),
    hotpot('kimchi-tofu-pot', '韩式泡菜豆腐锅', 25, '泡菜、豆腐和午餐肉煮到入味，鸡蛋最后下锅凝固，不做蛋花汤。', ['泡菜锅', '韩式豆腐锅'], ['meat', 'egg-tofu', 'regional', 'spicy'], [
      ['韩式泡菜', 250, '克', 'vegetable'], ['嫩豆腐', 400, '克', 'protein'], ['午餐肉', 150, '克', 'protein'], ['鸡蛋', 1, '枚', 'protein'], ['金针菇', 150, '克', 'vegetable'], ['洋葱', 100, '克', 'vegetable'], ['韩式辣酱', 25, '克', 'pantry'], ['大葱', 1, '根', 'vegetable'], ['年糕', 150, '克', 'staple']
    ], { image: null, art: 'soup' }),
    hotpot('guizhou-sour-fish-pot', '贵州酸汤鱼火锅', 35, '鱼片在红酸汤里涮熟，再下豆腐和蔬菜，酸辣开胃。', ['贵州酸汤鱼', '酸汤鱼火锅'], ['seafood', 'egg-tofu', 'regional', 'spicy'], [
      ['草鱼片', 400, '克', 'protein'], ['番茄', 2, '个', 'vegetable'], ['黄豆芽', 150, '克', 'vegetable'], ['嫩豆腐', 250, '克', 'protein'], ['金针菇', 150, '克', 'vegetable'], ['红酸汤', 150, '毫升', 'pantry'], ['姜', 10, '克', 'vegetable'], ['木姜子油', 5, '毫升', 'pantry'], ['盐', 2, '克', 'pantry']
    ], { image: null, art: 'soup' }),
    hotpot('cantonese-congee-pot', '粤式粥底火锅', 40, '绵滑米粥作锅底，分批涮鱼片、鲜虾和蔬菜，清淡鲜甜。', ['粥底火锅', '顺德粥底火锅'], ['seafood', 'meat', 'regional', 'staple'], [
      ['大米', 80, '克', 'staple'], ['鲜虾', 250, '克', 'protein'], ['草鱼片', 200, '克', 'protein'], ['牛肉片', 200, '克', 'protein'], ['生菜', 200, '克', 'vegetable'], ['鲜香菇', 100, '克', 'vegetable'], ['姜丝', 10, '克', 'vegetable'], ['盐', 2, '克', 'pantry'], ['白胡椒粉', 1, '克', 'pantry'], ['清水', 1200, '毫升', 'pantry']
    ], { image: null, art: 'soup' })
  ];

  window.HOME_FILTERS = [
    { id: 'all', label: '全部' },
    { id: 'dish', label: '非汤小菜', kind: 'dish' },
    { id: 'hotpot', label: '围炉火锅', kind: 'hotpot' },
    { id: 'quick', label: '25 分钟快手', tag: 'quick' },
    { id: 'meat', label: '肉禽下饭', tag: 'meat' },
    { id: 'vegetable', label: '清爽素菜', tag: 'vegetable' },
    { id: 'egg-tofu', label: '蛋与豆腐', tag: 'egg-tofu' },
    { id: 'seafood', label: '鱼虾水产', tag: 'seafood' },
    { id: 'staple', label: '主食小吃甜品', tag: 'staple' },
    { id: 'regional', label: '地方风味', tag: 'regional' },
    { id: 'spicy', label: '香辣开胃', tag: 'spicy' }
  ];
  for (const [id, file] of Object.entries({
    'garlic-shrimp': 'menu-garlic-shrimp.webp',
    'pepper-pork': 'menu-pepper-pork.webp',
    'mapo-tofu': 'menu-mapo-tofu.webp',
    'teriyaki-salmon': 'menu-teriyaki-salmon.webp',
    'potato-shreds': 'menu-potato-shreds.webp',
    'braised-pork': 'menu-braised-pork.webp',
    'kung-pao-chicken': 'menu-kung-pao-chicken.webp',
    'sweet-sour-ribs': 'menu-sweet-sour-ribs.webp',
    'twice-cooked-pork': 'menu-twice-cooked-pork.webp',
    'cola-wings': 'menu-cola-wings.webp',
    'mouthwatering-chicken': 'menu-mouthwatering-chicken.webp',
    'braised-pork-trotter': 'menu-braised-pork-trotter.webp',
    'yuxiang-eggplant': 'menu-yuxiang-eggplant.webp',
    'garlic-eggplant': 'menu-garlic-eggplant.webp',
    'fried-dumplings': 'menu-fried-dumplings.webp',
    'bibimbap': 'menu-bibimbap.webp'
  })) curatedPhotos[id] = file;
  window.HOME_RECIPES.forEach(recipe => {
    if (curatedPhotos[recipe.id]) recipe.image = photo(recipe.id);
  });

  window.HOME_DISHES = window.HOME_RECIPES.filter(recipe => recipe.kind === 'dish');
  window.HOME_HOTPOTS = window.HOME_RECIPES.filter(recipe => recipe.kind === 'hotpot');
  window.HOME_RECIPE_BY_ID = new Map(window.HOME_RECIPES.map(recipe => [recipe.id, recipe]));
})();
