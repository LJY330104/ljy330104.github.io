  /* ============================================================
     应用主逻辑（IIFE 隔离作用域）
     ============================================================ */
  (function () {
    'use strict';

    const $  = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => ctx.querySelectorAll(sel);

    document.documentElement.classList.remove('no-js');
    document.body.classList.remove('no-js');

    /* ----------------------------------------------------------
       模块 1：跨页链接（本站其它页面还有明暗模式，统一交给深色）
       ---------------------------------------------------------- */
    const Links = (() => {
      const sync = () => {
        document.querySelectorAll(
          'a[href^="index.html"], a[href^="academic.html"], a[href^="now.html"]'
        ).forEach((link) => {
          const href = link.getAttribute('href') || '';
          const target = href.split('?')[0];
          const hash = href.split('#')[1];
          if (!target) return;
          link.setAttribute('href', target + '?theme=dark' + (hash ? '#' + hash : ''));
        });
      };

      return { init: sync };
    })();
    /* ----------------------------------------------------------
       模块 2：导航栏滚动
       ---------------------------------------------------------- */
    const Navbar = (() => {
      const header = $('#header');
      const init = () => {
        const onScroll = () => {
          header.classList.toggle('scrolled', window.scrollY > 24);
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
      };
      return { init };
    })();

    /* ----------------------------------------------------------
       模块 3：滚动入场
       ---------------------------------------------------------- */
    const Reveal = (() => {
      const SEL = '.reveal';
      const show = (el) => el.classList.add('active');

      const init = () => {
        const els = $$(SEL);

        if (!('IntersectionObserver' in window)) {
          els.forEach(show);
          return;
        }

        const observer = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              show(entry.target);
              observer.unobserve(entry.target);
            }
          });
        }, { threshold: 0.01, rootMargin: '0px 0px -60px 0px' });

        els.forEach((el) => observer.observe(el));

        setTimeout(() => {
          els.forEach((el) => {
            if (!el.classList.contains('active')
                && el.getBoundingClientRect().top < window.innerHeight) {
              show(el);
            }
          });
        }, 3000);
      };

      return { init };
    })();

    /* ----------------------------------------------------------
       模块 4：日志列表
       ------------------------------------------------------------
       卡片元数据来自 content/posts.js（普通 script，所以本地 file:// 也读得到），
       正文是 content/posts/ 下的小脚本，点开哪篇才加载哪篇。
       新增日志：照 content/posts/_template.js 写正文，
       再往 posts.js 的 posts 里加一条记录。
       ---------------------------------------------------------- */
    const Posts = (() => {
      const list = $('#postList');
      const search = $('#postSearch');
      const chipRow = $('#tagRow');
      const countEl = $('#postCount');
      const emptyEl = $('#postEmpty');

      let posts = [];
      let byId = {};          // id → 元数据（DOM 的变化都从这里找）
      let activeTag = 'all';
      let keyword = '';

      const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (c) => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
      ));

      const normalize = (text) => String(text || '').toLowerCase().replace(/\s+/g, ' ').trim();
      const cardOf = (post) => document.getElementById('p-' + post.id);

      const makeCard = (post) => {
        const tagHtml = post.tags
          .map((tag) => '<span class="post-tag">' + esc(tag) + '</span>')
          .join('');

        const card = document.createElement('article');
        card.className = 'post';
        card.id = 'p-' + post.id;
        card.dataset.tags = post.tags.join(' ');
        card.innerHTML =
          '<div class="post-top">' +
            '<span class="post-date">' + esc(post.date) + '</span>' +
            '<span class="post-dot" aria-hidden="true"></span>' +
            '<span>' + esc(post.readTime || '') + '</span>' +
          '</div>' +
          '<h3 class="post-title">' +
            '<button class="post-open" type="button" aria-expanded="false" ' +
                    'aria-controls="b-' + esc(post.id) + '">' +
              esc(post.title) +
            '</button>' +
          '</h3>' +
          '<p class="post-excerpt">' + esc(post.excerpt || '') + '</p>' +
          '<div class="post-tags">' + tagHtml + '</div>' +
          '<span class="post-plus" aria-hidden="true"></span>' +
          '<div class="post-body" id="b-' + esc(post.id) + '">' +
            '<div class="prose"></div>' +
          '</div>';

        return card;
      };

      const renderChips = (tags) => {
        if (!chipRow) return;

        chipRow.innerHTML = '';
        ['all'].concat(tags).forEach((value) => {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'tag-chip' + (value === 'all' ? ' is-active' : '');
          chip.dataset.tag = value;
          chip.setAttribute('aria-pressed', String(value === 'all'));
          chip.textContent = value === 'all' ? '全部' : value;
          chipRow.appendChild(chip);
        });
      };

      const setOpen = (card, open) => {
        card.classList.toggle('is-open', open);
        const btn = $('.post-open', card);
        if (btn) btn.setAttribute('aria-expanded', String(open));
      };

      // 正文是一段普通脚本，加载后把 HTML 放到 window.BLOG_BODIES 上。
      // 不用 fetch：本地直接打开（file://）时浏览器会拦 fetch，却不会拦 <script>。
      const bodyPromise = (post) => {
        if (post.bodyHtml != null) return Promise.resolve(post.bodyHtml);
        if (post.bodyPromise) return post.bodyPromise;

        post.bodyPromise = new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = post.file;
          script.async = true;
          script.onload = () => {
            const body = window.BLOG_BODIES && window.BLOG_BODIES[post.id];
            if (body == null) reject(new Error('正文脚本里没有这一篇：' + post.id));
            else resolve(body);
          };
          script.onerror = () => reject(new Error('正文脚本加载失败：' + post.file));
          document.head.appendChild(script);
        });
        return post.bodyPromise;
      };

      // 鼠标悬上来时先顺手加载，点开就几乎是瞬开
      const prefetch = (post) => {
        if (post.loaded || post.bodyPromise) return;
        bodyPromise(post).catch(() => {});
      };

      const loadBody = (post) => {
        const card = cardOf(post);
        if (!card || post.loaded || post.loading) return;

        const prose = $('.prose', card);
        prose.innerHTML = '<p class="post-loading">正在取正文…</p>';
        post.loading = true;

        bodyPromise(post).then((html) => {
          post.bodyHtml = html;
          post.loaded = true;
          post.loading = false;
          prose.innerHTML = String(html).trim();
          post.bodyText = normalize(prose.textContent);
          apply();          // 正文也算进搜索范围了
        }).catch(() => {
          post.loading = false;
          post.bodyPromise = null;      // 下次点开还能再试
          prose.innerHTML = '<p class="post-loading">这篇没取到，检查一下 content/posts 里的文件名对不对。</p>';
        });
      };

      const openPost = (post, silent) => {
        const card = cardOf(post);
        if (!card) return;

        setOpen(card, true);
        loadBody(post);

        if (!silent) {
          // 把当前这篇记进地址栏，关掉再刷新也还能定位
          try { history.replaceState(null, '', '#' + card.id); } catch (e) {}

          // 展开之后如果标题被顶出视口，轻轻拉回来一点
          const rect = card.getBoundingClientRect();
          if (rect.top < 88) {
            window.scrollBy({ top: rect.top - 88, left: 0, behavior: 'smooth' });
          }
        }
      };

      const closePost = (post) => {
        const card = cardOf(post);
        if (!card) return;

        setOpen(card, false);
        if (location.hash === '#' + card.id) {
          try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
        }
      };

      const apply = () => {
        let shown = 0;

        posts.forEach((post) => {
          const card = cardOf(post);
          if (!card) return;

          const tagOk = activeTag === 'all' || post.tags.indexOf(activeTag) !== -1;
          const haystack = normalize([
            post.title,
            post.excerpt,
            post.tags.join(' '),
            post.bodyText || ''
          ].join(' '));
          const textOk = !keyword || haystack.indexOf(keyword) !== -1;
          const visible = tagOk && textOk;

          card.classList.toggle('is-hidden', !visible);
          if (visible) shown += 1;
        });

        if (countEl) {
          countEl.textContent = posts.length === 0
            ? '共 0 篇'
            : (shown === posts.length
              ? '共 ' + posts.length + ' 篇'
              : '显示 ' + shown + ' / ' + posts.length + ' 篇');
        }

        if (emptyEl) {
          emptyEl.innerHTML = posts.length === 0
            ? '还没有日志。第一篇还在路上。'
            : '没找到匹配的日志。换个关键词，或者回到 <strong>全部</strong> 看看。';
          emptyEl.classList.toggle('is-visible', shown === 0);
        }
      };

      const mount = (rawPosts, declaredTags) => {
        posts = rawPosts
          .filter((post) => post && post.id && post.file)
          .map((post) => ({
            id: post.id,
            date: post.date || '',
            readTime: post.readTime || '',
            tags: Array.isArray(post.tags) ? post.tags : [],
            title: post.title || '',
            excerpt: post.excerpt || '',
            file: post.file,
            loaded: false,
            loading: false,
            bodyPromise: null,
            bodyHtml: null,
            bodyText: ''
          }))
          .sort((a, b) => String(b.date).localeCompare(String(a.date)));

        byId = {};
        if (list) {
          list.innerHTML = '';
          posts.forEach((post) => {
            byId[post.id] = post;
            list.appendChild(makeCard(post));
          });
        }

        // 标签条：先在 posts.js 里声明的顺序，再补上文章里新出现的标签
        const used = [];
        posts.forEach((post) => {
          post.tags.forEach((tag) => {
            if (used.indexOf(tag) === -1) used.push(tag);
          });
        });
        const ordered = declaredTags.concat(used.filter((tag) => declaredTags.indexOf(tag) === -1));
        renderChips(ordered);

        apply();
      };

      const readIndex = () => {
        const data = window.BLOG_INDEX;
        if (!data) return null;
        if (Array.isArray(data)) return { raw: data, tags: [] };
        return {
          raw: data.posts || [],
          tags: Array.isArray(data.tags) ? data.tags : []
        };
      };

      const init = () => {
        if (!list) return;

        // 事件委托：卡片是后来渲染的，不用逐条重绑
        list.addEventListener('click', (event) => {
          const btn = event.target.closest && event.target.closest('.post-open');
          if (!btn) return;
          const card = btn.closest('.post');
          const post = card && byId[card.id.slice(2)];
          if (!post) return;

          if (card.classList.contains('is-open')) closePost(post);
          else openPost(post);
        });

        list.addEventListener('pointerover', (event) => {
          const card = event.target.closest && event.target.closest('.post');
          const post = card && byId[card.id.slice(2)];
          if (post) prefetch(post);
        }, { passive: true });

        if (search) {
          search.addEventListener('input', () => {
            keyword = normalize(search.value);
            apply();
          });
        }

        if (chipRow) {
          chipRow.addEventListener('click', (event) => {
            const chip = event.target.closest && event.target.closest('.tag-chip');
            if (!chip) return;

            activeTag = chip.dataset.tag || 'all';
            $$('.tag-chip', chipRow).forEach((el) => {
              const on = el === chip;
              el.classList.toggle('is-active', on);
              el.setAttribute('aria-pressed', String(on));
            });
            apply();
          });
        }

        const index = readIndex();
        if (!index) {
          if (emptyEl) {
            emptyEl.innerHTML =
              '日志目录没读出来：检查一下 <code>content/posts.js</code> 有没有加载成功。';
            emptyEl.classList.add('is-visible');
          }
          return;
        }

        mount(index.raw, index.tags);

        // 带 #p-xxx 打开时直接展开那一篇
        const hash = (location.hash || '').slice(1);
        const target = hash && document.getElementById(hash);
        if (target && target.classList.contains('post')) {
          const post = byId[hash.slice(2)];
          if (post) {
            openPost(post, true);
            setTimeout(() => {
              window.scrollTo({
                top: target.getBoundingClientRect().top + window.scrollY - 92,
                left: 0,
                behavior: 'auto'
              });
            }, 60);
          }
        }
      };

      return { init };
    })();

    /* ----------------------------------------------------------
       模块 5：跃迁入场收尾
       ---------------------------------------------------------- */
    const WarpIn = (() => {
      const init = () => {
        const root = document.documentElement;
        const overlay = $('#warpIn');
        if (!overlay) return;

        if (!root.classList.contains('blog-transition-in')) {
          overlay.remove();   // 不是跃迁进来，别在 DOM 里留个空罩子
          return;
        }

        try { sessionStorage.removeItem('blog-transition'); } catch (e) {}

        // 从四面向中心收的线条，接住首页那一片白光
        const host = $('#warpInStreaks');
        if (host) {
          const COUNT = 44;
          const frag = document.createDocumentFragment();
          for (let i = 0; i < COUNT; i += 1) {
            const line = document.createElement('span');
            line.className = 'warp-in-streak';
            line.style.setProperty('--a', (i / COUNT * 360 + Math.random() * 4).toFixed(2) + 'deg');
            line.style.setProperty('--len', (40 + Math.random() * 130).toFixed(0) + 'px');
            line.style.setProperty('--w', (1.4 + Math.random() * 1.4).toFixed(2) + 'px');
            line.style.setProperty('--delay', (30 + Math.random() * 260).toFixed(0) + 'ms');
            frag.appendChild(line);
          }
          host.appendChild(frag);
        }

        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          root.classList.remove('blog-transition-in');
          overlay.remove();
        };

        setTimeout(() => overlay.classList.add('is-out'), 560);
        setTimeout(finish, 1100);
      };

      return { init };
    })();

    /* ----------------------------------------------------------
       模块 6：博客 → 首页 绿色波纹转场
       ---------------------------------------------------------- */
    const PageTransition = (() => {
      const reduceMotion = () => window.matchMedia
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const init = () => {
        document.addEventListener('click', (event) => {
          const link = event.target.closest && event.target.closest('a[href^="index.html"]');
          if (!link) return;

          if (event.defaultPrevented || event.button !== 0) return;
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          if (reduceMotion()) return;
          if (document.querySelector('.page-wipe')) return;

          event.preventDefault();

          const rect = link.getBoundingClientRect();
          const wipe = document.createElement('div');
          wipe.className = 'page-wipe';
          wipe.setAttribute('aria-hidden', 'true');
          wipe.style.setProperty('--wipe-x', (rect.left + rect.width / 2) + 'px');
          wipe.style.setProperty('--wipe-y', (rect.top + rect.height / 2) + 'px');
          document.body.appendChild(wipe);

          requestAnimationFrame(() => {
            requestAnimationFrame(() => wipe.classList.add('is-active'));
          });

          try { sessionStorage.setItem('index-transition', '1'); } catch (e) {}

          // 保留 #contact 这类锚点，别让波纹把跳转目标吃掉
          const href = link.getAttribute('href') || '';
          const hash = href.split('#')[1];

          setTimeout(() => {
            window.location.href = 'index.html?theme=dark' + (hash ? '#' + hash : '');
          }, 470);
        });

        // 从缓存里恢复页面时，别让绿波或跃迁罩子留在屏幕上
        window.addEventListener('pageshow', (event) => {
          if (!event.persisted) return;
          const wipe = document.querySelector('.page-wipe');
          if (wipe) wipe.remove();
          const overlay = $('#warpIn');
          if (overlay) overlay.remove();
          document.documentElement.classList.remove('blog-transition-in');
        });
      };

      return { init };
    })();

    Links.init();
    Navbar.init();
    Reveal.init();
    Posts.init();
    WarpIn.init();
    PageTransition.init();
  })();
