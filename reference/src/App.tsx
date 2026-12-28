import { useCallback, useMemo, useState } from "react";
import data from "./works.json";
import { ContactForm } from "./components/ContactForm";
import { FlowField } from "./components/FlowField";
import { Lightbox } from "./components/Lightbox";
import { useTheme } from "./hooks/useTheme";

export type Work = (typeof data.works)[number];
const works = data.works;
const mediaOptions = ["全部媒介", ...Array.from(new Set(works.map((work) => work.medium)))];
const yearOptions = ["全部年份", ...Array.from(new Set(works.map((work) => String(work.year)))).sort().reverse()];

function ArrowIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19L19 5M8 5h11v11" /></svg>;
}

function ThemeButton({ theme, onToggle, footer = false }: { theme: "light" | "dark"; onToggle: () => void; footer?: boolean }) {
  const next = theme === "light" ? "深色" : "浅色";
  return (
    <button type="button" className={`theme-button ${footer ? "footer-theme" : ""}`} onClick={onToggle} aria-label={`切换至${next}主题`} title={`切换至${next}主题`}>
      {theme === "light" ? (
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 15.2A8.8 8.8 0 018.8 3.5 9 9 0 1020.5 15.2z" /></svg>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.5" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4l1.4 1.4m0-14.2l-1.4 1.4M6.3 17.7l-1.4 1.4" /></svg>
      )}
      <span>{next}</span>
    </button>
  );
}

function App() {
  const { theme, toggleTheme } = useTheme();
  const [medium, setMedium] = useState("全部媒介");
  const [year, setYear] = useState("全部年份");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const closeLightbox = useCallback(() => setSelectedId(null), []);
  const filteredWorks = useMemo(() => works.filter((work) =>
    (medium === "全部媒介" || work.medium === medium) && (year === "全部年份" || String(work.year) === year),
  ), [medium, year]);

  const resetFilters = () => { setMedium("全部媒介"); setYear("全部年份"); };

  return (
    <>
      <a className="skip-link" href="#main">跳到主要内容</a>
      <header className="site-header" id="top">
        <a className="brand" href="#top" aria-label="林见深作品集首页">
          <svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="14" /><circle cx="18" cy="18" r="4" /><path d="M18 1v8m0 18v8M1 18h8m18 0h8" /></svg>
          <span>林见深<small>JIANSHEN LIN</small></span>
        </a>
        <nav aria-label="主导航">
          <a href="#works">作品<sup>12</sup></a>
          <a href="#exhibitions">展览</a>
          <a href="#contact">联系</a>
        </nav>
        <ThemeButton theme={theme} onToggle={toggleTheme} />
      </header>

      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <FlowField theme={theme} />
          <div className="hero-orbit" aria-hidden="true"><span /><span /><i /></div>
          <div className="hero-content">
            <p className="hero-eyebrow"><span />生成艺术 · 空间装置 · 声音视觉</p>
            <h1 id="hero-title">把不可见的事，<br />变成<span>可见。</span></h1>
            <p className="hero-intro">我以代码、光线与空间为材料，捕捉风的轨迹、磁场的偏转和数据的呼吸。每一次观看，都是作品继续生成的开始。</p>
            <a className="primary-button hero-cta" href="#works">进入作品现场<ArrowIcon /></a>
          </div>
          <div className="hero-aside">
            <p>GENERATIVE ART<br />& SPATIAL PRACTICE</p>
            <p>SHANGHAI<br />31.2304° N, 121.4737° E</p>
          </div>
          <div className="hero-bottomline">
            <span>在规则与偶然之间，寻找感知的新坐标。</span>
            <a href="#statement" aria-label="向下了解创作方法"><span>SCROLL TO EXPLORE</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16m-6-6l6 6 6-6" /></svg></a>
          </div>
        </section>

        <section className="statement section-pad" id="statement" aria-labelledby="statement-title">
          <div className="section-label"><span>创作陈述</span><span>ARTIST STATEMENT</span></div>
          <div className="statement-grid">
            <h2 id="statement-title">代码不是答案，<br />而是一种<span>提问的方式。</span></h2>
            <div className="statement-copy">
              <p>我关注那些无法被直接触摸、却真实塑造我们的事物。传感器把它们转译为数据，算法赋予它们节奏，空间装置则让身体重新参与其中。</p>
              <p>作品不追求复制自然，而是建立一套可以生长的规则。观者的位置、一次停留、一阵风，都可能让最终形态偏离预设。</p>
              <a className="text-link" href="#method">了解创作方法<ArrowIcon /></a>
            </div>
          </div>
        </section>

        <section className="works-section section-pad" id="works" aria-labelledby="works-title">
          <div className="section-heading">
            <div><p className="section-label single">SELECTED WORKS · 2023—2025</p><h2 id="works-title">十二次感知的实验</h2></div>
            <p>从潮汐到磁场，从低频回声到城市呼吸。<br />选择媒介与年份，进入作品的生成现场。</p>
          </div>
          <div className="filter-panel" aria-label="筛选作品">
            <fieldset>
              <legend>按媒介</legend>
              <div className="media-filters">
                {mediaOptions.map((option) => (
                  <button key={option} type="button" aria-pressed={medium === option} onClick={() => { setMedium(option); setSelectedId(null); }}>{option}</button>
                ))}
              </div>
            </fieldset>
            <div className="year-filter">
              <label htmlFor="year-filter">按年份</label>
              <select id="year-filter" value={year} onChange={(event) => { setYear(event.target.value); setSelectedId(null); }}>
                {yearOptions.map((option) => <option key={option}>{option}</option>)}
              </select>
            </div>
            <output className="result-count" role="status" aria-live="polite" data-result-count={filteredWorks.length}>
              <strong>{String(filteredWorks.length).padStart(2, "0")}</strong><span>件作品</span>
            </output>
          </div>

          {filteredWorks.length ? (
            <div className="work-grid" data-testid="work-grid">
              {filteredWorks.map((work) => (
                <article className="work-card" key={work.id} data-medium={work.medium} data-year={work.year} data-work-id={work.id}>
                  <button type="button" className="work-open" onClick={() => setSelectedId(work.id)} aria-label={`查看作品：${work.title}`}>
                    <span className="work-image-wrap">
                      <img src={work.image} alt={`${work.title}：原创${work.medium}作品`} width="1200" height="900" loading="lazy" decoding="async" />
                      <span className="work-view">查看作品<ArrowIcon /></span>
                    </span>
                    <span className="work-meta"><span>{work.medium}</span><span>{work.year}</span></span>
                    <span className="work-title-line"><strong>{work.title}</strong><span>{work.englishTitle}</span></span>
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state" role="status">
              <p>这个交集暂时没有作品。</p><span>换一个媒介或年份，继续探索。</span>
              <button type="button" className="text-button" onClick={resetFilters}>重置全部筛选</button>
            </div>
          )}
        </section>

        <section className="method-section section-pad" id="method" aria-labelledby="method-title">
          <div className="section-label"><span>从信号到空间</span><span>PROCESS</span></div>
          <div className="method-grid">
            <div className="method-heading"><h2 id="method-title">让规则生长，<br />让偶然发生。</h2><p>每件作品从同一个问题出发：<br />如何让不可见的关系变得可感？</p></div>
            <ol className="method-steps">
              <li><span>A</span><div><h3>采集 / LISTEN</h3><p>记录潮汐、风速、声音和城市节奏，保留数据中的不规则与噪声。</p></div></li>
              <li><span>B</span><div><h3>转译 / TRANSLATE</h3><p>建立映射和生成规则，让数值成为轨迹、密度、光色和空间距离。</p></div></li>
              <li><span>C</span><div><h3>共演 / INVITE</h3><p>把观看者的动作纳入规则，让作品在每一次相遇中呈现不同的面貌。</p></div></li>
            </ol>
          </div>
        </section>

        <section className="exhibitions-section section-pad" id="exhibitions" aria-labelledby="exhibitions-title">
          <div className="section-heading">
            <div><p className="section-label single">SELECTED EXHIBITIONS</p><h2 id="exhibitions-title">展览与现场</h2></div>
            <p>点击年份，展开作品曾经发生的空间。<br />以下展览均为本评测题的虚构情境。</p>
          </div>
          <div className="timeline">
            <details open>
              <summary><span className="timeline-year">2025</span><span className="timeline-title">感知的第二种秩序</span><span className="timeline-place">上海 · 江岸当代艺术空间</span><span className="timeline-action">展开 / 收起</span></summary>
              <div className="timeline-detail"><p>个展 / 2025.09.12—11.30</p><p>呈现《潮汐记忆》《无声磁场》《蓝色回声》三件新作。展厅中的传感器把观众的位置转译为光场偏移，让每次停留都改变空间的重心。</p><span>参展媒介：生成影像、空间装置、声音视觉</span></div>
            </details>
            <details>
              <summary><span className="timeline-year">2024</span><span className="timeline-title">数据有生命吗？</span><span className="timeline-place">深圳 · 湾流双年展</span><span className="timeline-action">展开 / 收起</span></summary>
              <div className="timeline-detail"><p>群展 / 2024.04.20—07.08</p><p>《数据苔原》与《引力花园》共同构成一座数字生态温室。程序每日以新的随机种子延续生长，将不可重复的运行状态留存在展览档案中。</p><span>策展主题：算法生态与非人类视角</span></div>
            </details>
            <details>
              <summary><span className="timeline-year">2023</span><span className="timeline-title">黑夜测量计划</span><span className="timeline-place">杭州 · 象山艺术公社</span><span className="timeline-action">展开 / 收起</span></summary>
              <div className="timeline-detail"><p>群展 / 2023.10.01—12.16</p><p>《暗夜信标》在暗室中回应远处的脚步，《城市呼吸》则将白日的声音振幅重新投射到夜间立面。两件作品形成一场跨越昼夜的对话。</p><span>参展媒介：交互灯光、声音与空间装置</span></div>
            </details>
          </div>
        </section>

        <section className="contact-section section-pad" id="contact" aria-labelledby="contact-title">
          <div className="contact-intro">
            <p className="section-label single">START A CONVERSATION</p>
            <h2 id="contact-title">让下一次<br /><span>感知发生。</span></h2>
            <p>如果你正在策划一场展览、一处公共空间，或一次尚未被定义的合作，欢迎把空间、时间与想法写在这里。</p>
            <div className="contact-note"><span>合作方向</span><p>展览策划 / 公共艺术<br />生成视觉 / 创意技术<br />讲座与工作坊</p></div>
          </div>
          <ContactForm />
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand" href="#top"><span>林见深<small>JIANSHEN LIN</small></span></a>
        <p>以代码为笔，以空间为纸。<br /><span>© 2026 虚构艺术家作品集 · 用于 Visual Coding 评测</span></p>
        <ThemeButton theme={theme} onToggle={toggleTheme} footer />
        <a className="back-top" href="#top">回到顶部<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V4m-6 6l6-6 6 6" /></svg></a>
      </footer>

      {selectedId && <Lightbox works={filteredWorks} selectedId={selectedId} onSelect={setSelectedId} onClose={closeLightbox} />}
    </>
  );
}

export default App;
