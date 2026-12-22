function extractProduct() {
    function getPublisher() {
  // 書誌情報のアイコン一覧
  const publisher = document.querySelector(
    "#rpi-attribute-book_details-publisher .rpi-attribute-value"
  )?.innerText.trim();

  if (publisher) return publisher;

  // 登録情報から検索
  for (const item of document.querySelectorAll(
    "#detailBullets_feature_div li"
  )) {
    const text = item.innerText
      .replace(/[\u200e\u200f]/g, "")
      .trim();

    const match = text.match(
      /^(?:出版社|Publisher)\s*[:：]\s*(.+)$/i
    );

    if (match) {
      return match[1]
        .replace(/\s*\([^()]*\)\s*$/, "")
        .trim();
    }
  }

  return "";
}

  function getImageUrl() {
    const img = document.querySelector("#landingImage")
           ?? document.querySelector("#imgBlkFront");

    if (!img) return "";

    const hires = img.getAttribute("data-old-hires");
    if (hires) return hires;

      try {
        const images = JSON.parse(
          img.getAttribute("data-a-dynamic-image") || "{}"
      );

      const sorted = Object.entries(images).sort(
        (a, b) =>
          b[1][0] * b[1][1] - a[1][0] * a[1][1]
      );

      if (sorted.length > 0) {
        return sorted[0][0];
      }
    } catch {}

    return img.currentSrc || img.src;
  }

  const authors = Array.from(
      document.querySelectorAll(".author"),
      e => e.innerText.trim()
  );


    const getText = (selector) =>
    document.querySelector(selector)?.textContent.trim() ?? "";

  const title = getText("#productTitle");

  const price = getText(
    "#corePrice_feature_div .a-offscreen"
  ) || getText(
    "#corePriceDisplay_desktop_feature_div .a-offscreen"
  );

  const asin = location.pathname.match(
    /\/(?:dp|gp\/product)\/([A-Z0-9]{10})(?:\/|$)/
  )?.[1];

    console.log(title);
   
  if (!title || !asin) {
    throw new Error("商品情報を取得できません");
  }

    const isbn13 = document.querySelector(
	"#rpi-attribute-book_details-isbn13 .rpi-attribute-value"
    )?.textContent.trim();
    
    console.log(isbn13);
    const url = `${location.origin}/dp/${asin}`;
    const imgUrl = getImageUrl();
    const publisher = getPublisher();
    return { title, price, asin, url, imgUrl, authors, publisher, isbn13};
}


chrome.action.onClicked.addListener(async (tab) => {
  try {
    const hostname = new URL(tab.url).hostname;

    if (!["www.amazon.co.jp", "amazon.co.jp",
          "www.amazon.com", "amazon.com"].includes(hostname)) {
      return;
    }

    const [response] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: extractProduct
    });

      const { title, price, asin, url, imgUrl, authors, publisher, isbn13 } = response.result;


    /*
    const text = [
      `商品名: ${title}`,
      `価格: ${price}`,
      `ASIN: ${asin}`,
	`URL: ${url}`,
	`IMG: ${imgUrl}`,
	`出版社: ${publisher}`,
	`著者: ${authors.join("")}`
    ].join("\n"); */

     const text = `
<div>
  <span class="title"> ${title} </span>
  <span class="author"> ${authors.join("")} </span>
  <span class="isbn"> ISBN ${isbn13} </span>
  <span class="publisher"> ${publisher} </span>
</div>
<p>

</p>
<a href="${url}">
  <img src="${imgUrl}" width="100px">
</a>
`;

    await navigator.clipboard.writeText(text);

    await chrome.action.setBadgeText({
      tabId: tab.id,
      text: "OK"
    });
  } catch (error) {
    console.error(error);

    await chrome.action.setBadgeText({
      tabId: tab.id,
      text: "ERR"
    });
  }
});
