/* =========================================================
   LINE LIFF
   ========================================================= */

const LIFF_ID = "2011294905-ICLoZzNA";

let liffInitPromise = Promise.resolve();
let lineIdToken = "";
let lineEnvironment = false;
let submittingOrder = false;

/*
 * 重要：這裡「絕對不呼叫 liff.login()」。
 *
 * 客人從官方 LINE 的 LIFF 入口進來時，LIFF 會在 LINE 內完成初始化，
 * 我們只取得目前使用者的 ID Token，讓下單完成後 Server 可以通知本人。
 *
 * 如果客人直接輸入 Render 網址，網站仍可正常點餐；只是沒有 LINE 身分，
 * 因此無法把完成通知推回該客人的 LINE。
 */
if (window.liff) {
  liffInitPromise = liff
    .init({ liffId: LIFF_ID })
    .then(() => {
      try {
        lineEnvironment = liff.isInClient();
        if (liff.isLoggedIn()) {
          lineIdToken = liff.getIDToken() || "";
        }
      } catch (e) {
        console.warn("LINE LIFF 使用者資訊取得失敗：", e);
        lineIdToken = "";
      }
    })
    .catch(e => {
      console.warn("LINE LIFF 初始化失敗：", e);
      lineIdToken = "";
      lineEnvironment = false;
    });
}


/* =========================================================
   藥師的私房紅茶｜前台 app.js
   ========================================================= */

const products = [

  {
    id: 1,
    category: "紅茶系列",
    name: "老樹麥香",
    subtitle: "古早味麥香紅茶",
    price: 30
  },

  {
    id: 2,
    category: "紅茶系列",
    name: "菁玉紅茶",
    subtitle: "英式下午茶(伯爵)",
    price: 45
  },

  {
    id: 3,
    category: "紅茶系列",
    name: "蜜香紅茶",
    subtitle: "（不是加蜂蜜）茶葉回甘帶有熟蜜的香氣",
    price: 45
  },

  {
    id: 4,
    category: "紅茶系列",
    name: "觀音紅茶",
    subtitle: "帶有鐵觀音風味的紅茶",
    price: 45
  },

  {
    id: 5,
    category: "紅茶系列",
    name: "紫霞仙子紅茶",
    subtitle: "阿薩姆基底，獨特果香，醇厚回甘",
    price: 50
  },

  {
    id: 6,
    category: "紅茶系列",
    name: "藥師皇茶",
    subtitle: "獨特的山林木質香氣",
    price: 55
  },

  {
    id: 7,
    category: "紅茶系列",
    name: "台茶十八號（紅玉）",
    subtitle: "茶香獨特，口感濃郁強烈",
    price: 75
  },

  {
    id: 8,
    category: "鮮奶茶系列",
    name: "招牌鮮奶茶",
    subtitle: "特製奶茶茶湯，類似麥香奶茶",
    price: 50
  },

  {
    id: 9,
    category: "鮮奶茶系列",
    name: "菁玉鮮奶茶",
    subtitle: "英式鮮奶茶(伯爵)",
    price: 50
  },

  {
    id: 10,
    category: "鮮奶茶系列",
    name: "蜜香鮮奶茶",
    subtitle: "（不是加蜂蜜）茶葉回甘帶有熟蜜的香氣",
    price: 50
  },

  {
    id: 11,
    category: "鮮奶茶系列",
    name: "觀音鮮奶茶",
    subtitle: "讓人耳目一新的特別風味",
    price: 55
  },

  {
    id: 12,
    category: "鮮奶茶系列",
    name: "阿薩姆鮮奶茶",
    subtitle: "阿薩姆品種獨特的甘醇芳香",
    price: 55
  },

  {
    id: 13,
    category: "鮮奶茶系列",
    name: "戰豆奶茶",
    subtitle: "非基改豆漿＋紅茶",
    price: 50
  },

  {
    id: 14,
    category: "果實紅茶系列",
    name: "葡萄柚",
    subtitle: "鮮榨果汁 × 精選紅茶",
    price: 60
  },

  {
    id: 15,
    category: "果實紅茶系列",
    name: "檸檬",
    subtitle: "鮮榨果汁 × 精選紅茶",
    price: 50
  },

  {
    id: 16,
    category: "果實紅茶系列",
    name: "桑椹",
    subtitle: "固定甜度，冰塊可選",
    price: 60,
    fixedSweetness: true
  },

  {
    id: 17,
    category: "果實紅茶系列",
    name: "綜合果實",
    subtitle: "鮮榨果汁 × 精選紅茶",
    price: 60
  },

  {
    id: 18,
    category: "果實紅茶系列",
    name: "蔓越莓",
    subtitle: "鮮榨果汁 × 精選紅茶",
    price: 55
  }

];


/* =========================================================
   甜度 / 冰度
   ========================================================= */

const sweetnessOptions = [
  "無糖",
  "一分",
  "三分",
  "五分",
  "八分",
  "十分"
];

const iceOptions = [
  "去冰",
  "微冰",
  "少冰",
  "正常冰"
];


/* =========================================================
   購物車
   ========================================================= */

const cart = [];

let bag1Count = 0;
let bag2Count = 0;


/* =========================================================
   DOM
   ========================================================= */

function qs(selector) {
  return document.querySelector(selector);
}


/* =========================================================
   金額
   ========================================================= */

function money(number) {
  return `$${number}`;
}


/* =========================================================
   商品卡片
   ========================================================= */

function productCard(product) {

  return `
    <article class="card">

      <div>

        <h3>
          ${product.name}
        </h3>

        <p>
          ${product.subtitle}
        </p>

        <div class="price">
          ${money(product.price)}
        </div>

      </div>

      <button
        class="choose"
        data-add="${product.id}"
        type="button"
      >
        ＋ 選擇
      </button>

    </article>
  `;

}


/* =========================================================
   商品列表
   ========================================================= */

function ensureFruitTeaUI() {
  // 若原本 HTML 尚未建立果實紅茶分類，便由前台程式自動新增，
  // 不需要更動其他頁面區塊或既有商品。
  if (!qs("#fruitTea")) {
    const section = document.createElement("section");
    section.id = "fruitTeaSection";
    section.className = "menu-section";
    section.innerHTML = `
      <h2>果實紅茶系列</h2>
      <div id="fruitTea"></div>
    `;

    const milkSection = qs("#milkTeaSection");
    if (milkSection && milkSection.parentNode) {
      milkSection.insertAdjacentElement("afterend", section);
    } else {
      const milkTea = qs("#milkTea");
      const anchor = milkTea && milkTea.parentNode;
      if (anchor && anchor.parentNode) {
        anchor.parentNode.insertBefore(section, anchor.nextSibling);
      } else {
        (qs("main") || document.body).appendChild(section);
      }
    }
  }

  const tabs = qs(".tabs");
  if (tabs && !tabs.querySelector('[data-filter="果實紅茶系列"]')) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.filter = "果實紅茶系列";
    button.textContent = "果實紅茶系列";
    tabs.appendChild(button);
  }
}


function render(filter = "全部") {

  ensureFruitTeaUI();

  const blackTea = qs("#blackTea");
  const milkTea = qs("#milkTea");
  const blackTeaSection = qs("#blackTeaSection");
  const milkTeaSection = qs("#milkTeaSection");
  const fruitTea = qs("#fruitTea");
  const fruitTeaSection = qs("#fruitTeaSection");

  if (blackTea) {
    blackTea.innerHTML = "";
  }

  if (milkTea) {
    milkTea.innerHTML = "";
  }
  if (fruitTea) {
    fruitTea.innerHTML = "";
  }

  // 分類切換時，連同「系列標題區塊」一起顯示／隱藏。
  // 避免選「紅茶系列」時底下仍出現「鮮奶茶系列」，反之亦然。
  if (blackTeaSection) {
    blackTeaSection.style.display =
      filter === "全部" || filter === "紅茶系列" ? "" : "none";
  }

  if (milkTeaSection) {
    milkTeaSection.style.display =
      filter === "全部" || filter === "鮮奶茶系列" ? "" : "none";
  }

  if (fruitTeaSection) {
    fruitTeaSection.style.display =
      filter === "全部" || filter === "果實紅茶系列" ? "" : "none";
  }


  const groups = {
    "紅茶系列": "#blackTea",
    "鮮奶茶系列": "#milkTea",
    "果實紅茶系列": "#fruitTea"
  };


  products
    .filter(
      product =>
        filter === "全部" ||
        product.category === filter
    )
    .forEach(
      product => {

        const target =
          groups[product.category];

        const container =
          qs(target);

        if (!container) {
          return;
        }

        container.insertAdjacentHTML(
          "beforeend",
          productCard(product)
        );

      }
    );


  document
    .querySelectorAll("[data-add]")
    .forEach(button => {

      button.onclick = () => {

        add(
          Number(
            button.dataset.add
          )
        );

      };

    });


  document
    .querySelectorAll(".tabs button")
    .forEach(button => {

      button.classList.toggle(
        "active",
        button.dataset.filter === filter
      );

    });

}


/* =========================================================
   商品選擇
   ========================================================= */

function add(id) {

  const product =
    products.find(
      item =>
        item.id === id
    );

  if (!product) {
    return;
  }

  showProductOptions(product);

}


/* =========================================================
   商品選項視窗
   ========================================================= */

function showProductOptions(product) {

  const oldModal =
    document.querySelector(
      "#productOptionsModal"
    );

  if (oldModal) {
    oldModal.remove();
  }


  let quantity = 1;


  const modal =
    document.createElement(
      "div"
    );

  modal.id =
    "productOptionsModal";


  modal.innerHTML = `

    <div
      style="
        position:fixed;
        inset:0;
        z-index:9999;
        background:rgba(0,0,0,.55);
        display:flex;
        align-items:center;
        justify-content:center;
        padding:18px;
        box-sizing:border-box;
      "
    >

      <div
        role="dialog"
        aria-modal="true"
        style="
          width:min(520px,100%);
          max-height:90vh;
          overflow:auto;
          background:#fff;
          border-radius:24px;
          padding:24px;
          box-shadow:0 20px 60px rgba(0,0,0,.3);
          box-sizing:border-box;
        "
      >

        <div
          style="
            display:flex;
            justify-content:space-between;
            align-items:flex-start;
            gap:12px;
            margin-bottom:20px;
          "
        >

          <div>

            <h2
              style="
                margin:0 0 6px;
                font-size:25px;
                color:#2b211d;
              "
            >
              ${product.name}
            </h2>

            <div
              style="
                color:#8a756b;
                font-size:15px;
              "
            >
              ${product.subtitle}
            </div>

            <div
              style="
                margin-top:8px;
                color:#a93226;
                font-size:22px;
                font-weight:700;
              "
            >
              ${money(product.price)}／杯
            </div>

          </div>

          <button
            type="button"
            data-product-options-close
            aria-label="關閉"
            style="
              border:0;
              background:#f1ebe6;
              width:42px;
              height:42px;
              border-radius:50%;
              font-size:25px;
              cursor:pointer;
              flex:none;
            "
          >
            ×
          </button>

        </div>


        <!-- 數量 -->

        <div
          style="
            padding:16px;
            background:#faf6f1;
            border-radius:16px;
          "
        >

          <div
            style="
              font-weight:700;
              font-size:18px;
              color:#2b211d;
              margin-bottom:12px;
            "
          >
            數量
          </div>

          <div
            style="
              display:flex;
              align-items:center;
              gap:16px;
            "
          >

            <button
              type="button"
              data-option-minus
              style="
                width:54px;
                height:50px;
                border:1px solid #dccfc2;
                border-radius:12px;
                background:#fff;
                font-size:26px;
                cursor:pointer;
              "
            >
              −
            </button>

            <strong
              data-option-quantity
              style="
                min-width:42px;
                text-align:center;
                font-size:23px;
              "
            >
              1
            </strong>

            <button
              type="button"
              data-option-plus
              style="
                width:54px;
                height:50px;
                border:1px solid #dccfc2;
                border-radius:12px;
                background:#fff;
                font-size:26px;
                cursor:pointer;
              "
            >
              ＋
            </button>

          </div>

        </div>


        ${product.fixedSweetness ? `
          <div
            style="
              margin-top:18px;
              padding:13px 15px;
              border-radius:12px;
              background:#f7f0e8;
              color:#7b3329;
              font-weight:700;
              font-size:16px;
            "
          >
            甜度：固定甜度（此品項不提供甜度調整）
          </div>
        ` : `
          <!-- 甜度 -->
          <label
            style="
              display:block;
              font-weight:700;
              font-size:18px;
              color:#2b211d;
              margin:18px 0 8px;
            "
          >
            甜度
          </label>

          <select
            data-option-sweetness
            style="
              width:100%;
              padding:14px;
              box-sizing:border-box;
              border:1px solid #dccfc2;
              border-radius:12px;
              background:#fff;
              font-size:17px;
            "
          >
            ${sweetnessOptions.map(value => `
              <option value="${value}">${value}</option>
            `).join("")}
          </select>
        `}


                <!-- 冰塊 -->

        <label
          style="
            display:block;
            font-weight:700;
            font-size:18px;
            color:#2b211d;
            margin:18px 0 8px;
          "
        >
          冰塊
        </label>

        <select
          data-option-ice
          style="
            width:100%;
            padding:14px;
            box-sizing:border-box;
            border:1px solid #dccfc2;
            border-radius:12px;
            background:#fff;
            font-size:17px;
          "
        >

          ${iceOptions
            .map(
              value =>
                `
                <option value="${value}">
                  ${value}
                </option>
                `
            )
            .join("")}

        </select>


        <!-- 按鈕 -->

        <div
          style="
            display:flex;
            gap:12px;
            margin-top:24px;
          "
        >

          <button
            type="button"
            data-product-options-cancel
            style="
              flex:1;
              padding:15px;
              border:1px solid #dccfc2;
              border-radius:14px;
              background:#fff;
              color:#5b4a42;
              font-size:18px;
              font-weight:700;
              cursor:pointer;
            "
          >
            取消
          </button>

          <button
            type="button"
            data-product-options-add
            style="
              flex:1;
              padding:15px;
              border:0;
              border-radius:14px;
              background:#a93226;
              color:#fff;
              font-size:18px;
              font-weight:700;
              cursor:pointer;
            "
          >
            加入購物車
          </button>

        </div>

      </div>

    </div>

  `;


  document.body.appendChild(
    modal
  );


  const quantityElement =
    modal.querySelector(
      "[data-option-quantity]"
    );

  const sweetnessSelect =
    modal.querySelector(
      "[data-option-sweetness]"
    );

  const iceSelect =
    modal.querySelector(
      "[data-option-ice]"
    );


  const updateQuantity =
    () => {

      quantityElement.textContent =
        quantity;

    };


  const close =
    () => {

      modal.remove();

    };


  modal
    .querySelector(
      "[data-option-minus]"
    )
    .onclick = () => {

      quantity =
        Math.max(
          1,
          quantity - 1
        );

      updateQuantity();

    };


  modal
    .querySelector(
      "[data-option-plus]"
    )
    .onclick = () => {

      quantity =
        Math.min(
          99,
          quantity + 1
        );

      updateQuantity();

    };


  modal
    .querySelector(
      "[data-product-options-close]"
    )
    .onclick = close;


  modal
    .querySelector(
      "[data-product-options-cancel]"
    )
    .onclick = close;


  modal.addEventListener(
    "click",
    event => {

      if (
        event.target ===
        modal.firstElementChild
      ) {

        close();

      }

    }
  );


  modal
    .querySelector(
      "[data-product-options-add]"
    )
    .onclick = () => {

      addConfiguredProduct(
        product,
        quantity,
        sweetnessSelect ? sweetnessSelect.value : "固定甜度",
        iceSelect.value
      );

      close();

    };

}


/* =========================================================
   加入購物車
   ========================================================= */

function addConfiguredProduct(
  product,
  quantity,
  sweetness,
  ice
) {

  const found =
    cart.find(
      item =>
        item.id === product.id &&
        item.sweetness === sweetness &&
        item.ice === ice
    );


  if (found) {

    found.quantity +=
      quantity;

  } else {

    cart.push({

      id:
        product.id,

      name:
        product.name,

      subtitle:
        product.subtitle,

      price:
        product.price,

      quantity:
        quantity,

      sweetness:
        sweetness,

      fixedSweetness:
        !!product.fixedSweetness,

      ice:
        ice

    });

  }


  updateCart();

  renderCart();

  toast(
    `${product.name} × ${quantity} 已加入訂單`
  );

}


/* =========================================================
   計算飲料杯數
   ========================================================= */

function getDrinkCount() {

  return cart.reduce(
    (
      sum,
      item
    ) => {

      return (
        sum +
        Math.max(
          0,
          Number(
            item.quantity || 0
          )
        )
      );

    },
    0
  );

}


/* =========================================================
   製作時間
   ========================================================= */

function getPreparationMinutes() {

  // 依「購物車內所有飲料的總杯數」計算製作時間，
  // 不看品項種類數；同一品項買多杯也會全部計入。
  const cups = getDrinkCount();

  if (cups <= 0) return 0;
  if (cups === 1) return 10;
  if (cups <= 5) return 20;
  if (cups <= 9) return 30;
  if (cups <= 12) return 40;
  if (cups <= 15) return 50;
  return 60;

}


/* =========================================================
   時間補 0
   ========================================================= */

function pad(number) {

  return String(
    number
  ).padStart(
    2,
    "0"
  );

}


/* =========================================================
   營業日
   週三～週日
   週一、週二公休
   ========================================================= */

function isBusinessDay(date) {
  // JavaScript getDay(): 0=日、1=一、2=二、3=三…6=六。
  // 店家週一、週二公休，所以只有週三～週日可以預訂。
  const day = date.getDay();
  return day !== 1 && day !== 2;
}


/* =========================================================
   日期顯示
   ========================================================= */

function formatDate(date) {

  const weekdayNames = [
    "日",
    "一",
    "二",
    "三",
    "四",
    "五",
    "六"
  ];

  return `
    ${date.getMonth() + 1}/${date.getDate()}
   （${weekdayNames[date.getDay()]}）
  `;

}


/* =========================================================
   建立日期時間
   ========================================================= */

function createDateTime(
  date,
  hour,
  minute
) {

  const result =
    new Date(date);

  result.setHours(
    hour,
    minute,
    0,
    0
  );

  return result;

}


/* =========================================================
   取得下一個營業日
   ========================================================= */

function getNextBusinessDay(
  date
) {

  const result =
    new Date(date);

  do {

    result.setDate(
      result.getDate() + 1
    );

  } while (
    !isBusinessDay(result)
  );

  return result;

}


/* =========================================================
   取餐時間
   ========================================================= */

function updatePickupTimeOptions() {

  const input = document.querySelector('[name="pickupDateTime"]');
  if (!input) return;

  let select = input;

  if (input.tagName.toLowerCase() !== "select") {
    select = document.createElement("select");
    if (input.className) select.className = input.className;
    select.id = input.id || "pickupDateTime";
    select.name = "pickupDateTime";
    select.required = true;
    input.replaceWith(select);
  }

  const oldValue = select.value;
  const now = new Date();
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  select.innerHTML = "";

  const firstOption = document.createElement("option");
  firstOption.value = "";
  firstOption.textContent = "請選擇取餐日期與時間";
  select.appendChild(firstOption);

  /*
   * 取餐規則：
   * 1. 依購物車內「所有飲料總杯數」決定最早取餐時間。
   * 2. 今天下單：從現在時間 + 製作時間開始計算。
   * 3. 預訂未來日期：從當日 11:30 + 製作時間開始計算。
   * 4. 時間以 10 分鐘為一格，最後取餐時間 21:40。
   * 5. 週一、週二為公休日，不提供取餐日期。
   * 6. 今天 21:30 後不能再下今天的單，但仍可預訂未來日期。
   */
  const preparationMinutes = getPreparationMinutes();

  // 僅提供接下來 7 天的可預訂日期；週一、週二公休不可預訂。
  // 但週一、週二為公休日，永遠不建立任何取餐選項。
  for (let offset = 0; offset <= 7; offset++) {
    const date = new Date(today);
    date.setDate(today.getDate() + offset);

    // 最重要的公休日防線：週一、週二完全不建立日期群組。
    if (!isBusinessDay(date)) continue;

    const isToday = offset === 0;
    const dateGroup = document.createElement("optgroup");
    dateGroup.label = `${formatDate(date)}｜${isToday ? "今天" : "可預訂"}`;

    const openingTime = createDateTime(date, 11, 30);
    const lastPickupTime = createDateTime(date, 21, 40);

    let firstTime;

    if (isToday) {
      const orderCutoff = createDateTime(today, 21, 30);

      // 21:30 後不再提供今天的取餐時段。
      if (now > orderCutoff) continue;

      // 今天：從「現在」加上依總杯數計算的製作時間。
      firstTime = new Date(
        now.getTime() + preparationMinutes * 60000
      );
    } else {
      // 未來日期：從 11:30 開始，再加上依總杯數計算的製作時間。
      firstTime = new Date(
        openingTime.getTime() + preparationMinutes * 60000
      );
    }

    // 對齊到下一個 10 分鐘刻度，例如 11:41 → 11:50。
    const minutes = firstTime.getMinutes();
    const remainder = minutes % 10;

    if (remainder !== 0) {
      firstTime.setMinutes(minutes + (10 - remainder));
    }

    firstTime.setSeconds(0, 0);

    // 若計算後早於 11:30，至少從 11:30 起算。
    if (firstTime < openingTime) {
      firstTime = new Date(openingTime);
    }

    // 若製作時間已超過最後取餐時間，該日期不提供時段。
    if (firstTime > lastPickupTime) continue;

    for (
      let time = new Date(firstTime);
      time <= lastPickupTime;
      time.setMinutes(time.getMinutes() + 10)
    ) {
      const option = document.createElement("option");

      option.value =
        `${date.getMonth() + 1}/${date.getDate()} ` +
        `${pad(time.getHours())}:${pad(time.getMinutes())}`;

      option.textContent =
        `${formatDate(date).trim()} ` +
        `${pad(time.getHours())}:${pad(time.getMinutes())}`;

      dateGroup.appendChild(option);
    }

    if (dateGroup.children.length > 0) {
      select.appendChild(dateGroup);
    }
  }

  // 最後再做一次保險檢查：任何標示為週一或週二的日期群組都不允許留在下拉選單。
  Array.from(select.querySelectorAll('optgroup')).forEach(group => {
    const text = String(group.label || '');
    if (/（[一二]）/.test(text)) {
      group.remove();
    }
  });

  if (select.options.length === 1) {
    firstOption.textContent = "目前無可預約取餐時間";
  }

  if (oldValue) {
    const option = Array.from(select.options)
      .find(item => item.value === oldValue);

    if (option) {
      select.value = oldValue;
    }
  }

  select.style.width = "100%";
  select.style.padding = "12px";
  select.style.borderRadius = "10px";
  select.style.border = "1px solid #dccfc2";
  select.style.background = "#fff";
  select.style.fontSize = "16px";
}
/* =========================================================
   更新購物車數量
   ========================================================= */

function updateCart() {

  const cartCount =
    qs("#cartCount");


  if (cartCount) {

    cartCount.textContent =
      getDrinkCount();

  }


  const dialog =
    qs("#cartDialog");


  if (
    dialog &&
    dialog.open
  ) {

    updatePickupTimeOptions();

  }

}


/* =========================================================
   顯示購物車
   ========================================================= */

function renderCart() {

  const box =
    qs("#cartItems");


  if (!box) {
    return;
  }


  if (!cart.length) {

    box.innerHTML =
      `
      <p>
        目前還沒有選擇商品。
      </p>
      `;


    const total =
      qs("#cartTotal");


    if (total) {

      total.textContent =
        "$0";

    }


    return;

  }


  box.innerHTML =
    cart
      .map(
        (
          item,
          index
        ) =>

          `
          <div class="cart-row">

            <strong>
              ${item.name}
            </strong>

            　
            ${money(item.price)}

            <div class="cart-controls">

              <button
                type="button"
                data-minus="${index}"
              >
                −
              </button>

              <span>
                ${item.quantity}
              </span>

              <button
                type="button"
                data-plus="${index}"
              >
                ＋
              </button>

              ${
                item.fixedSweetness
                  ? `<span style="font-size:14px;color:#8a756b;white-space:nowrap;">固定甜度</span>`
                  : `
                    <select data-sweet="${index}">
                      ${sweetnessOptions.map(value => `
                        <option value="${value}" ${item.sweetness === value ? "selected" : ""}>
                          ${value}
                        </option>
                      `).join("")}
                    </select>
                  `
              }

              <select
                data-ice="${index}"
              >

                ${iceOptions
                  .map(
                    value =>
                      `
                      <option
                        value="${value}"
                        ${
                          item.ice ===
                          value
                            ? "selected"
                            : ""
                        }
                      >
                        ${value}
                      </option>
                      `
                  )
                  .join("")}

              </select>

            </div>

          </div>
          `
      )
      .join("");


  const drinkTotal =
    cart.reduce(
      (
        sum,
        item
      ) =>
        sum +
        item.price *
        item.quantity,
      0
    );


  const bagTotal =
    bag1Count * 1 +
    bag2Count * 2;


  const total =
    drinkTotal +
    bagTotal;


  const totalElement =
    qs("#cartTotal");


  if (totalElement) {

    totalElement.textContent =
      money(total);

  }


  /*
    減少
  */

  document
    .querySelectorAll(
      "[data-minus]"
    )
    .forEach(
      button => {

        button.onclick =
          () => {

            const index =
              Number(
                button.dataset.minus
              );


            cart[index].quantity -=
              1;


            if (
              cart[index].quantity <=
              0
            ) {

              cart.splice(
                index,
                1
              );

            }


            renderCart();

            updateCart();

          };

      }
    );


  /*
    增加
  */

  document
    .querySelectorAll(
      "[data-plus]"
    )
    .forEach(
      button => {

        button.onclick =
          () => {

            const index =
              Number(
                button.dataset.plus
              );


            cart[index].quantity +=
              1;


            renderCart();

            updateCart();

          };

      }
    );


  /*
    甜度
  */

  document
    .querySelectorAll(
      "[data-sweet]"
    )
    .forEach(
      select => {

        select.onchange =
          () => {

            const index =
              Number(
                select.dataset.sweet
              );


            cart[index].sweetness =
              select.value;

            renderCart();

          };

      }
    );


  /*
    冰塊
  */

  document
    .querySelectorAll(
      "[data-ice]"
    )
    .forEach(
      select => {

        select.onchange =
          () => {

            const index =
              Number(
                select.dataset.ice
              );


            cart[index].ice =
              select.value;

            renderCart();

          };

      }
    );

}


/* =========================================================
   開啟購物車
   ========================================================= */

const cartButton =
  qs("#cartButton");


if (cartButton) {

  cartButton.onclick =
    () => {

      renderCart();

      updatePickupTimeOptions();


      const dialog =
        qs("#cartDialog");


      if (
        dialog &&
        typeof dialog.showModal ===
          "function"
      ) {

        dialog.showModal();

      }

    };

}


/* =========================================================
   關閉購物車
   ========================================================= */

const closeCart =
  qs("#closeCart");


if (closeCart) {

  closeCart.onclick =
    () => {

      const dialog =
        qs("#cartDialog");


      if (dialog) {

        dialog.close();

      }

    };

}


/* =========================================================
   點擊 Dialog 外部關閉
   ========================================================= */

const cartDialog =
  qs("#cartDialog");


if (cartDialog) {

  cartDialog.addEventListener(
    "click",
    event => {

      if (
        event.target ===
        cartDialog
      ) {

        cartDialog.close();

      }

    }
  );

}


/* =========================================================
   購物袋
   ========================================================= */

function changeBag(
  type,
  amount
) {

  if (
    type ===
    "bag1"
  ) {

    bag1Count =
      Math.max(
        0,
        bag1Count +
        amount
      );


    const element =
      qs("#bag1Count");


    if (element) {

      element.textContent =
        bag1Count;

    }

  }


  if (
    type ===
    "bag2"
  ) {

    bag2Count =
      Math.max(
        0,
        bag2Count +
        amount
      );


    const element =
      qs("#bag2Count");


    if (element) {

      element.textContent =
        bag2Count;

    }

  }


  renderCart();

}


/* =========================================================
   下單完成通知
   ========================================================= */
function showOrderSuccess(orderId, total, pickupDateTime) {
  const modal = qs("#orderSuccessModal");
  const orderIdEl = qs("#successOrderId");
  const pickupEl = qs("#successPickupTime");
  const totalEl = qs("#successOrderTotal");

  if (!modal) return;

  if (orderIdEl) orderIdEl.textContent = orderId || "—";
  if (pickupEl) pickupEl.textContent = pickupDateTime || "—";
  if (totalEl) totalEl.textContent = money(Number(total) || 0);

  // 關閉購物車確認視窗，完成通知改用原生 <dialog> 的 Top Layer，
  // 因此會真正浮在整個網頁最上層，不會被排到頁面最下面。
  const cartDialog = qs("#cartDialog");
  if (cartDialog && typeof cartDialog.close === "function" && cartDialog.open) {
    cartDialog.close();
  }

  // 完成通知一定是 fixed overlay，永遠蓋在整個菜單上方。
  // 不把成功內容插回 <main>，避免在 iPhone LINE / Safari WebView 中
  // 因 CSS 載入或 position 失效而跑到菜單最下面。
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
  modal.style.display = "flex";
  modal.style.position = "fixed";
  modal.style.inset = "0";
  modal.style.zIndex = "2147483647";
  document.body.style.overflow = "hidden";
}

function hideOrderSuccess() {
  const modal = qs("#orderSuccessModal");
  if (!modal) return;

  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
  modal.style.display = "none";
  document.body.style.overflow = "";
}

const closeSuccessModal = qs("#closeSuccessModal");
if (closeSuccessModal) {
  closeSuccessModal.onclick = hideOrderSuccess;
}

const successModal = qs("#orderSuccessModal");
if (successModal) {
  // 點擊原生 dialog backdrop 時關閉；按鈕則正常關閉。
  successModal.addEventListener("click", event => {
    if (event.target === successModal) hideOrderSuccess();
  });
}


/* =========================================================
   送出訂單
   ========================================================= */

const orderForm =
  qs("#orderForm");


if (orderForm) {

  const phoneInput = orderForm.querySelector('input[name="phone"]');
  if (phoneInput) {
    // 電話欄最多只能輸入 10 碼；第 11 碼不接受，不自動截斷。
    let lastValidPhone = phoneInput.value.replace(/\D/g, '').slice(0, 10);

    phoneInput.addEventListener('beforeinput', (event) => {
      if (event.inputType === 'insertText' || event.inputType === 'insertFromPaste' || event.inputType === 'insertCompositionText') {
        const incoming = String(event.data || '').replace(/\D/g, '');
        const start = phoneInput.selectionStart ?? phoneInput.value.length;
        const end = phoneInput.selectionEnd ?? phoneInput.value.length;
        const nextValue = phoneInput.value.slice(0, start) + incoming + phoneInput.value.slice(end);
        if (nextValue.length > 10) {
          event.preventDefault();
        }
      }
    });

    phoneInput.addEventListener('paste', (event) => {
      const pasted = String(event.clipboardData?.getData('text') || '').replace(/\D/g, '');
      const start = phoneInput.selectionStart ?? phoneInput.value.length;
      const end = phoneInput.selectionEnd ?? phoneInput.value.length;
      const nextValue = phoneInput.value.slice(0, start) + pasted + phoneInput.value.slice(end);
      if (nextValue.length > 10) {
        event.preventDefault();
      }
    });

    phoneInput.addEventListener('input', () => {
      const digits = phoneInput.value.replace(/\D/g, '');
      if (digits.length > 10) {
        phoneInput.value = lastValidPhone;
        return;
      }
      phoneInput.value = digits;
      lastValidPhone = digits;
    });
  }

  orderForm.onsubmit =
    async event => {

      event.preventDefault();

      // 防止手機連點造成重複訂單。
      if (submittingOrder) return;
      submittingOrder = true;

      /*
        沒有商品不能送出
      */

      if (!cart.length) {

        toast(
          "請先選擇商品"
        );
        submittingOrder = false;
        return;

      }


      /*
        重新計算取餐時間。
        週一、週二為公休日，不能預訂。
        今日 21:30 後不能再下今日的單，但仍可預訂未來營業日。
      */

      updatePickupTimeOptions();

      updatePickupTimeOptions();


      const formData =
        new FormData(
          orderForm
        );


      const name =
        String(
          formData.get("name") ||
          ""
        ).trim();


      const phone =
        String(
          formData.get("phone") ||
          ""
        ).trim();


      const pickupDateTime =
        String(
          formData.get(
            "pickupDateTime"
          ) ||
          ""
        ).trim();


      const note =
        String(
          formData.get("note") ||
          ""
        ).trim();


      /*
        基本檢查
      */

      if (!name) {

        toast(
          "請輸入姓名"
        );
        submittingOrder = false;
        return;

      }


      if (!phone) {

        toast(
          "請輸入電話"
        );
        submittingOrder = false;
        return;

      }


      // 電話必須為台灣常用的 10 碼純數字格式；不足或超過 10 碼都不能送出。
      if (!/^\d{10}$/.test(phone)) {

        toast(
          "電話必須輸入10碼數字"
        );
        submittingOrder = false;
        return;

      }


      if (!pickupDateTime) {

        toast(
          "請選擇取餐日期與時間"
        );
        submittingOrder = false;
        return;

      }


      /*
        如果是從 LINE LIFF 開啟，先等 LIFF 初始化完成。
        一般瀏覽器則直接繼續，不影響原本點餐。
      */
      try {
        await liffInitPromise;
      } catch (e) {
        console.warn("LIFF 初始化等待失敗，繼續一般點餐流程：", e);
      }

      /*
        訂單資料
      */

      const payload = {

        customer: {

          name,

          phone,

          pickupDateTime,

          note

        },


        items:

          cart.map(
            item => ({

              id:
                item.id,

              name:
                item.name,

              price:
                item.price,

              quantity:
                item.quantity,

              sweetness:
                item.sweetness,

              ice:
                item.ice

            })
          ),


        bag1Count,

        bag2Count,


        preparationMinutes:
          getPreparationMinutes(),


        drinkCount:
          getDrinkCount(),

        lineIdToken:
          lineIdToken || ""

      };


      const result =
        qs("#result");


      if (result) {

        result.className =
          "";

        result.textContent =
          "送出中…";

      }


      try {

        const response =
          await fetch(
            "/api/orders",
            {

              method:
                "POST",

              credentials:
                "include",

              headers:
                {
                  "Content-Type":
                    "application/json"
                },

              body:
                JSON.stringify(
                  payload
                )

            }
          );


        const rawResponse = await response.text();
        let data = {};
        try {
          data = rawResponse ? JSON.parse(rawResponse) : {};
        } catch {
          data = {};
        }

        if (!response.ok) {
          throw new Error(
            data.message ||
            data.error ||
            `訂單送出失敗（HTTP ${response.status}）`
          );
        }


        /*
          顯示成功
        */

        /*
          改成跳出「完成下單通知」視窗，
          不再只把成功訊息顯示在訂單視窗底部。
        */
        if (result) {
          result.className = "";
          result.textContent = "";
        }

        showOrderSuccess(
          data.orderId || data.orderNumber || "",
          data.total || 0,
          data.pickupDateTime || pickupDateTime
        );


        /*
          清空購物車
        */

        cart.length =
          0;


        bag1Count =
          0;


        bag2Count =
          0;


        updateCart();


        /*
          重設表單
        */

        orderForm.reset();


        /*
          購物袋歸零
        */

        const bag1 =
          qs("#bag1Count");


        const bag2 =
          qs("#bag2Count");


        if (bag1) {

          bag1.textContent =
            "0";

        }


        if (bag2) {

          bag2.textContent =
            "0";

        }


        renderCart();


      } catch (error) {

        console.error(
          "訂單送出錯誤：",
          error
        );


        if (result) {

          result.className =
            "error";


          result.textContent =
            error.message ||
            "訂單送出失敗";

        } else {

          toast(
            error.message ||
            "訂單送出失敗"
          );

        }

      } finally {
        submittingOrder = false;
      }

    };

}


/* =========================================================
   Toast
   ========================================================= */

function toast(text) {

  const element =
    qs("#toast");


  if (!element) {

    return;

  }


  element.textContent =
    text;


  element.classList.add(
    "show"
  );


  setTimeout(
    () => {

      element.classList.remove(
        "show"
      );

    },
    1800
  );

}


/* =========================================================
   分類按鈕
   ========================================================= */

// 使用事件委派：果實紅茶按鈕是在 ensureFruitTeaUI() 中動態建立，
// 原本逐一綁定只會綁到 HTML 一開始就存在的按鈕，導致新分類無法點擊。
// 將事件綁在 .tabs 容器上，動態新增的分類也能正常切換。
const tabsContainer = document.querySelector(".tabs");

if (tabsContainer) {
  tabsContainer.addEventListener("click", event => {
    const button = event.target.closest("button[data-filter]");

    if (!button || !tabsContainer.contains(button)) {
      return;
    }

    render(button.dataset.filter);
  });
}


/* =========================================================
   初始化商品
   ========================================================= */

render();

updateCart();

renderCart();


/* =========================================================
   初始化取餐時間
   ========================================================= */

function initializePickupTimeField() {

  const input =
    document.querySelector(
      '[name="pickupDateTime"]'
    );


  if (!input) {

    return;

  }


  /*
    如果 HTML 原本是 input
    改成 select
  */

  if (
    input.tagName.toLowerCase() !==
    "select"
  ) {

    const select =
      document.createElement(
        "select"
      );


    /*
      保留 class
    */

    if (input.className) {

      select.className =
        input.className;

    }


    /*
      保留 id
    */

    select.id =
      input.id ||
      "pickupDateTime";


    select.name =
      "pickupDateTime";


    select.required =
      true;


    input.replaceWith(
      select
    );

  }


  updatePickupTimeOptions();

}


initializePickupTimeField();


/* =========================================================
   每分鐘重新計算取餐時間
   ========================================================= */

setInterval(
  () => {

    if (
      cart.length > 0
    ) {

      updatePickupTimeOptions();

    }

  },
  60 * 1000
);
