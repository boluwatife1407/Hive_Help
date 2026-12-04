/* ==========================================================================
   Hive Help — Mobile App Dashboard Controller
   Handles drawer, bottom tab nav, toasts, notes, Q&A, checklists & bookmarks
   ========================================================================== */

(function () {
  let state = null;
  let activeTab = "home";
  let showBookmarkedEventsOnly = false;
  let currentModalNote = null;
  let toastTimer = null;

  const { loadAppState, saveAppState, getCurrentUser, clearCurrentUser, getTodayISO, escapeHTML } =
    window.HiveData;

  /* ------------------------------------------------------------------------
     App Toast & Icon Helpers
     ------------------------------------------------------------------------ */
  function showToast(message) {
    const toast = document.getElementById("app-toast");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.hidden = true;
    }, 2200);
  }

  function bookmarkIconSVG(isBookmarked) {
    const fill = isBookmarked ? "currentColor" : "none";
    return `
      <svg width="17" height="17" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
      </svg>
    `;
  }

  function flagIconSVG(isFlagged) {
    const fill = isFlagged ? "currentColor" : "none";
    return `
      <svg width="17" height="17" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
        <line x1="4" y1="22" x2="4" y2="15"></line>
      </svg>
    `;
  }

  function isBookmarked(id) {
    return Array.isArray(state.bookmarks) && state.bookmarks.includes(id);
  }

  function toggleBookmark(id) {
    if (!Array.isArray(state.bookmarks)) {
      state.bookmarks = [];
    }
    if (state.bookmarks.includes(id)) {
      state.bookmarks = state.bookmarks.filter(function (item) {
        return item !== id;
      });
      showToast("Removed from bookmarks");
    } else {
      state.bookmarks.push(id);
      showToast("Saved to bookmarks");
    }
    saveAppState(state);
    renderAll();
  }

  /* ------------------------------------------------------------------------
     Header, App Drawer & Popovers
     ------------------------------------------------------------------------ */
  function renderStudentProfile() {
    const user = getCurrentUser();
    const initial = (user.name || "H").trim().charAt(0).toUpperCase();

    const avatarBtn = document.getElementById("profile-btn");
    if (avatarBtn) {
      avatarBtn.textContent = initial;
    }

    const sidebarInfo = document.getElementById("sidebar-student-info");
    if (sidebarInfo) {
      sidebarInfo.innerHTML = `
        <strong>${escapeHTML(user.name)}</strong>
        <div>${escapeHTML(user.nNumber)} · ${escapeHTML(user.campus)}</div>
        <div>${escapeHTML(user.program)} (${escapeHTML(user.semester)})</div>
      `;
    }

    const profileSummary = document.getElementById("profile-summary");
    if (profileSummary) {
      profileSummary.innerHTML = `
        <div><strong>${escapeHTML(user.name)}</strong></div>
        <div>Email: ${escapeHTML(user.email)}</div>
        <div>Student ID: ${escapeHTML(user.nNumber)}</div>
        <div>Campus: ${escapeHTML(user.campus)}</div>
        <div>Program: ${escapeHTML(user.program)}</div>
        <div>Semester: ${escapeHTML(user.semester)}</div>
      `;
    }
  }

  function renderNotifications() {
    const list = document.getElementById("notifications-list");
    if (!list) return;

    list.innerHTML = (state.notifications || [])
      .map(function (note) {
        return `
          <li class="popover__item">
            ${escapeHTML(note.text)}
            <span class="popover__meta">${escapeHTML(note.time)}</span>
          </li>
        `;
      })
      .join("");
  }

  function setDrawerOpen(isOpen) {
    const drawer = document.getElementById("app-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    const menuToggle = document.getElementById("menu-toggle");
    if (!drawer || !backdrop) return;

    drawer.hidden = !isOpen;
    backdrop.hidden = !isOpen;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    if (isOpen) {
      document.getElementById("close-drawer-btn").focus();
    }
  }

  function setupTopbarControls() {
    const menuToggle = document.getElementById("menu-toggle");
    const closeDrawerBtn = document.getElementById("close-drawer-btn");
    const drawerBackdrop = document.getElementById("drawer-backdrop");
    const notifBtn = document.getElementById("notifications-btn");
    const notifPopover = document.getElementById("notifications-popover");
    const profileBtn = document.getElementById("profile-btn");
    const profilePopover = document.getElementById("profile-popover");

    function closePopovers() {
      notifPopover.hidden = true;
      notifBtn.setAttribute("aria-expanded", "false");
      profilePopover.hidden = true;
      profileBtn.setAttribute("aria-expanded", "false");
    }

    menuToggle.addEventListener("click", function () {
      closePopovers();
      const drawer = document.getElementById("app-drawer");
      setDrawerOpen(drawer.hidden);
    });

    closeDrawerBtn.addEventListener("click", function () {
      setDrawerOpen(false);
    });

    drawerBackdrop.addEventListener("click", function () {
      setDrawerOpen(false);
    });

    notifBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      const willOpen = notifPopover.hidden;
      closePopovers();
      notifPopover.hidden = !willOpen;
      notifBtn.setAttribute("aria-expanded", String(willOpen));
    });

    profileBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      const willOpen = profilePopover.hidden;
      closePopovers();
      profilePopover.hidden = !willOpen;
      profileBtn.setAttribute("aria-expanded", String(willOpen));
    });

    document.addEventListener("click", function (event) {
      if (!notifPopover.contains(event.target) && !profilePopover.contains(event.target)) {
        closePopovers();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closePopovers();
        setDrawerOpen(false);
        closeNoteModal();
      }
    });

    [document.getElementById("logout-link"), document.getElementById("sidebar-logout")].forEach(function (el) {
      if (el) {
        el.addEventListener("click", function () {
          clearCurrentUser();
        });
      }
    });
  }

  /* ------------------------------------------------------------------------
     Bottom Navigation Tabs & Drawer Sync
     ------------------------------------------------------------------------ */
  function switchTab(tabName) {
    activeTab = tabName;

    const tabs = document.querySelectorAll(".bottom-nav__btn");
    tabs.forEach(function (btn) {
      const selected = btn.dataset.tab === tabName;
      btn.setAttribute("aria-selected", String(selected));
      btn.tabIndex = selected ? 0 : -1;
    });

    const panels = document.querySelectorAll(".tab-panel");
    panels.forEach(function (panel) {
      panel.hidden = panel.id !== `panel-${tabName}`;
    });

    const drawerLinks = document.querySelectorAll(".drawer__link");
    drawerLinks.forEach(function (link) {
      if (link.dataset.navTab === tabName) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    const mainScroll = document.getElementById("dashboard-main");
    if (mainScroll) {
      mainScroll.scrollTop = 0;
    }

    setDrawerOpen(false);
  }

  function setupTabs() {
    const tabButtons = Array.from(document.querySelectorAll(".bottom-nav__btn"));

    tabButtons.forEach(function (btn, index) {
      btn.addEventListener("click", function () {
        switchTab(btn.dataset.tab);
      });

      btn.addEventListener("keydown", function (event) {
        let nextIndex = null;
        if (event.key === "ArrowRight") {
          nextIndex = (index + 1) % tabButtons.length;
        } else if (event.key === "ArrowLeft") {
          nextIndex = (index - 1 + tabButtons.length) % tabButtons.length;
        }
        if (nextIndex !== null) {
          event.preventDefault();
          const target = tabButtons[nextIndex];
          switchTab(target.dataset.tab);
          target.focus();
        }
      });
    });

    document.querySelectorAll(".drawer__link").forEach(function (link) {
      link.addEventListener("click", function () {
        switchTab(link.dataset.navTab);
      });
    });

    document.querySelectorAll("[data-jump-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchTab(btn.dataset.jumpTab);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Home Tab
     ------------------------------------------------------------------------ */
  function renderHome() {
    const summaryGrid = document.getElementById("home-summary-grid");
    const bookmarkPill = document.getElementById("bookmark-count-pill");
    const previewChecklist = document.getElementById("home-checklist-preview");

    const latestNote = state.notes[0];
    const latestUnanswered =
      state.questions.find(function (q) {
        return !q.answered;
      }) || state.questions[0];

    const totalBookmarks =
      (state.bookmarks ? state.bookmarks.length : 0) +
      state.events.filter(function (e) {
        return e.bookmarked;
      }).length +
      state.assignments.filter(function (a) {
        return a.bookmarked;
      }).length;

    bookmarkPill.textContent = `${totalBookmarks} Bookmarked`;

    const cards = [];

    if (latestNote) {
      const noteSaved = isBookmarked(latestNote.id);
      cards.push(`
        <article class="item-card">
          <div class="item-card__top">
            <span class="pill">${escapeHTML(latestNote.course)}</span>
            <button
              type="button"
              class="icon-btn icon-btn--light ${noteSaved ? "icon-btn--active" : ""}"
              data-bookmark-id="${escapeHTML(latestNote.id)}"
              aria-label="${noteSaved ? "Remove bookmark from note" : "Bookmark note"}"
              aria-pressed="${noteSaved}"
            >
              ${bookmarkIconSVG(noteSaved)}
            </button>
          </div>
          <h3 class="item-card__title">${escapeHTML(latestNote.title)}</h3>
          <p class="item-card__preview">${escapeHTML(latestNote.preview)}</p>
          <div class="item-card__footer">
            <span>${escapeHTML(latestNote.date)}</span>
            <button type="button" class="btn btn--ghost" data-view-note="${escapeHTML(latestNote.id)}">Open</button>
          </div>
        </article>
      `);
    }

    if (latestUnanswered) {
      const qSaved = isBookmarked(latestUnanswered.id);
      cards.push(`
        <article class="item-card">
          <div class="item-card__top">
            <span class="pill pill--yellow">Q&amp;A · ${escapeHTML(latestUnanswered.course)}</span>
            <button
              type="button"
              class="icon-btn icon-btn--light ${qSaved ? "icon-btn--active" : ""}"
              data-bookmark-id="${escapeHTML(latestUnanswered.id)}"
              aria-label="${qSaved ? "Remove bookmark from question" : "Bookmark question"}"
              aria-pressed="${qSaved}"
            >
              ${bookmarkIconSVG(qSaved)}
            </button>
          </div>
          <h3 class="item-card__title">${escapeHTML(latestUnanswered.title)}</h3>
          <p class="item-card__preview">${escapeHTML(latestUnanswered.details)}</p>
          <div class="item-card__footer">
            <span>${escapeHTML(latestUnanswered.date)}</span>
            <button type="button" class="btn btn--ghost" data-jump-questions="true">Answer</button>
          </div>
        </article>
      `);
    }

    summaryGrid.innerHTML = cards.join("");

    previewChecklist.innerHTML = state.assignments
      .slice(0, 2)
      .map(function (item) {
        return renderChecklistRowHTML(item, "assignment");
      })
      .join("");

    if (state.featured) {
      document.getElementById("featured-tag").textContent = state.featured.tag;
      document.getElementById("featured-title").textContent = state.featured.title;
      document.getElementById("featured-description").textContent = state.featured.description;
      document.getElementById("featured-date").textContent = state.featured.date;
      document
        .getElementById("featured-image-placeholder")
        .setAttribute("aria-label", state.featured.imageAlt || "Featured content image placeholder");
    }
  }

  /* ------------------------------------------------------------------------
     Notes Tab
     ------------------------------------------------------------------------ */
  function populateNoteDropdowns() {
    const programGroupsHTML = window.HiveData.buildProgramOptgroupsHTML(state.programGroups);
    const semesterOptions = (state.semesters || []).map(function (s) {
      return `<option value="${escapeHTML(s)}">${escapeHTML(s)}</option>`;
    });

    const uniqueCourses = Array.from(
      new Set(
        state.notes.map(function (n) {
          return n.course;
        })
      )
    ).sort();

    const filterCourse = document.getElementById("filter-course");
    const filterProgram = document.getElementById("filter-program");
    const filterSemester = document.getElementById("filter-semester");
    const uploadProgram = document.getElementById("note-program");
    const uploadSemester = document.getElementById("note-semester");

    const prevCourse = filterCourse.value;
    const prevProgram = filterProgram.value;
    const prevSemester = filterSemester.value;

    filterCourse.innerHTML =
      '<option value="">Course</option>' +
      uniqueCourses
        .map(function (c) {
          return `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`;
        })
        .join("");

    filterProgram.innerHTML = '<option value="">Program</option>' + programGroupsHTML;
    filterSemester.innerHTML = '<option value="">Semester</option>' + semesterOptions.join("");

    uploadProgram.innerHTML = programGroupsHTML;
    uploadSemester.innerHTML = semesterOptions.join("");

    filterCourse.value = prevCourse;
    filterProgram.value = prevProgram;
    filterSemester.value = prevSemester;
  }

  function renderNotes() {
    const container = document.getElementById("notes-list");
    const searchVal = document.getElementById("notes-search").value.trim().toLowerCase();
    const courseVal = document.getElementById("filter-course").value;
    const programVal = document.getElementById("filter-program").value;
    const semesterVal = document.getElementById("filter-semester").value;

    const filtered = state.notes.filter(function (note) {
      const matchesSearch =
        !searchVal ||
        note.title.toLowerCase().includes(searchVal) ||
        note.course.toLowerCase().includes(searchVal) ||
        note.author.toLowerCase().includes(searchVal) ||
        note.preview.toLowerCase().includes(searchVal);
      const matchesCourse = !courseVal || note.course === courseVal;
      const matchesProgram = !programVal || note.program === programVal;
      const matchesSemester = !semesterVal || note.semester === semesterVal;
      return matchesSearch && matchesCourse && matchesProgram && matchesSemester;
    });

    if (filtered.length === 0) {
      container.innerHTML =
        '<div class="empty-state">No notes match your search or filters. Try clearing a filter or upload a new note!</div>';
      return;
    }

    container.innerHTML = filtered
      .map(function (note) {
        const saved = isBookmarked(note.id);
        return `
          <article class="item-card">
            <div class="item-card__top">
              <div style="display: flex; align-items: center; gap: 0.45rem; flex-wrap: wrap;">
                <span class="hex-badge hex-badge--sm" aria-hidden="true">${escapeHTML(note.fileType.slice(0, 3).toUpperCase())}</span>
                <span class="pill">${escapeHTML(note.course)}</span>
                <span class="pill pill--yellow">${escapeHTML(note.semester)}</span>
              </div>
              <button
                type="button"
                class="icon-btn icon-btn--light ${saved ? "icon-btn--active" : ""}"
                data-bookmark-id="${escapeHTML(note.id)}"
                aria-label="${saved ? "Remove bookmark from note" : "Bookmark note"}"
                aria-pressed="${saved}"
              >
                ${bookmarkIconSVG(saved)}
              </button>
            </div>
            <h3 class="item-card__title">${escapeHTML(note.title)}</h3>
            <p class="item-card__preview">${escapeHTML(note.preview)}</p>
            <div class="item-card__footer">
              <span>${escapeHTML(note.author)} · ${escapeHTML(note.date)}</span>
              <button type="button" class="btn btn--ghost" data-view-note="${escapeHTML(note.id)}">View / Download</button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function setupNotesControls() {
    const toggleBtn = document.getElementById("toggle-upload-btn");
    const cancelBtn = document.getElementById("cancel-upload-btn");
    const panel = document.getElementById("upload-note-panel");
    const form = document.getElementById("upload-note-form");
    const errorEl = document.getElementById("upload-note-error");

    function setPanelOpen(open) {
      panel.hidden = !open;
      toggleBtn.setAttribute("aria-expanded", String(open));
      if (open) {
        document.getElementById("note-title").focus();
      }
    }

    toggleBtn.addEventListener("click", function () {
      setPanelOpen(panel.hidden);
    });
    cancelBtn.addEventListener("click", function () {
      setPanelOpen(false);
    });

    ["notes-search", "filter-course", "filter-program", "filter-semester"].forEach(function (id) {
      document.getElementById(id).addEventListener("input", renderNotes);
      document.getElementById(id).addEventListener("change", renderNotes);
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const title = document.getElementById("note-title").value.trim();
      const course = document.getElementById("note-course").value.trim().toUpperCase();
      const program = document.getElementById("note-program").value;
      const semester = document.getElementById("note-semester").value;
      const fileType = document.getElementById("note-filetype").value;
      const fileInput = document.getElementById("note-file");
      const content = document.getElementById("note-content").value.trim();

      if (!title || !course || !content) {
        errorEl.textContent = "Please fill in the note title, course code, and note summary.";
        return;
      }

      errorEl.textContent = "";
      const user = getCurrentUser();
      const pickedFile = fileInput.files && fileInput.files[0] ? fileInput.files[0].name : "";

      state.notes.unshift({
        id: `note-${Date.now()}`,
        title: title,
        course: course,
        program: program,
        semester: semester,
        author: user.name || "Humber Student",
        date: getTodayISO(),
        fileType: fileType,
        fileName: pickedFile || `${course.toLowerCase().replace(/\s+/g, "-")}-note.txt`,
        preview: content.length > 120 ? content.slice(0, 117) + "..." : content,
        content: content
      });

      saveAppState(state);
      form.reset();
      setPanelOpen(false);
      populateNoteDropdowns();
      renderAll();
      showToast("Note published!");
    });
  }

  /* ------------------------------------------------------------------------
     Note Preview Bottom-Sheet Modal
     ------------------------------------------------------------------------ */
  function openNoteModal(noteId) {
    const note = state.notes.find(function (n) {
      return n.id === noteId;
    });
    if (!note) return;

    currentModalNote = note;
    document.getElementById("modal-note-course").textContent = `${note.course} · ${note.fileType}`;
    document.getElementById("modal-note-title").textContent = note.title;
    document.getElementById("modal-note-meta").textContent = `By ${note.author} · ${note.date} · ${note.fileName}`;
    document.getElementById("modal-note-content").textContent = note.content || note.preview;

    document.getElementById("note-modal").hidden = false;
    document.getElementById("close-modal-btn").focus();
  }

  function closeNoteModal() {
    const modal = document.getElementById("note-modal");
    if (modal && !modal.hidden) {
      modal.hidden = true;
      currentModalNote = null;
    }
  }

  function setupModal() {
    const modal = document.getElementById("note-modal");
    document.getElementById("close-modal-btn").addEventListener("click", closeNoteModal);
    document.getElementById("modal-close-footer-btn").addEventListener("click", closeNoteModal);

    modal.addEventListener("click", function (event) {
      if (event.target === modal) {
        closeNoteModal();
      }
    });

    document.getElementById("modal-download-btn").addEventListener("click", function () {
      if (!currentModalNote) return;
      const textBlob = new Blob(
        [
          `${currentModalNote.title}\nCourse: ${currentModalNote.course}\nAuthor: ${currentModalNote.author}\nDate: ${currentModalNote.date}\n\n${currentModalNote.content || currentModalNote.preview}\n`
        ],
        { type: "text/plain;charset=utf-8" }
      );
      const url = URL.createObjectURL(textBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = (currentModalNote.fileName || "hive-help-note").replace(/\.[^.]+$/, "") + ".txt";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast("Note downloaded!");
    });
  }

  /* ------------------------------------------------------------------------
     Questions Tab
     ------------------------------------------------------------------------ */
  function renderQuestions() {
    const container = document.getElementById("questions-list");

    if (!state.questions.length) {
      container.innerHTML = '<div class="empty-state">No questions posted yet. Ask the first question!</div>';
      return;
    }

    container.innerHTML = state.questions
      .map(function (q) {
        const saved = isBookmarked(q.id);
        const repliesHTML = (q.replies || [])
          .map(function (reply) {
            return `
              <div class="reply-item">
                <div class="reply-item__meta"><strong>${escapeHTML(reply.author)}</strong> · ${escapeHTML(reply.date)}</div>
                <div>${escapeHTML(reply.text)}</div>
              </div>
            `;
          })
          .join("");

        return `
          <article class="item-card">
            <div class="item-card__top">
              <div style="display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap;">
                <span class="pill">${escapeHTML(q.course)}</span>
                ${
                  q.answered
                    ? '<span class="pill pill--success">Answered</span>'
                    : '<span class="pill pill--yellow">Open</span>'
                }
              </div>
              <button
                type="button"
                class="icon-btn icon-btn--light ${saved ? "icon-btn--active" : ""}"
                data-bookmark-id="${escapeHTML(q.id)}"
                aria-label="${saved ? "Remove bookmark from question" : "Bookmark question"}"
                aria-pressed="${saved}"
              >
                ${bookmarkIconSVG(saved)}
              </button>
            </div>

            <h3 class="item-card__title">${escapeHTML(q.title)}</h3>
            <p class="item-card__preview">${escapeHTML(q.details)}</p>
            <div style="font-size: 0.76rem; color: var(--text-muted);">
              Asked by ${escapeHTML(q.author)} · ${escapeHTML(q.date)}
            </div>

            <div class="qa-actions">
              <button
                type="button"
                class="btn btn--ghost"
                data-upvote-id="${escapeHTML(q.id)}"
                aria-pressed="${Boolean(q.upvoted)}"
              >
                ▲ Upvote (${q.upvotes || 0})
              </button>
              <button
                type="button"
                class="btn btn--ghost"
                data-answered-id="${escapeHTML(q.id)}"
                aria-pressed="${Boolean(q.answered)}"
              >
                ${q.answered ? "✓ Answered" : "Mark as Answered"}
              </button>
            </div>

            <div class="replies-box">
              ${repliesHTML || '<div style="font-size: 0.8rem; color: var(--text-muted);">No replies yet.</div>'}
              <form class="reply-form" data-reply-form="${escapeHTML(q.id)}">
                <label class="sr-only" for="reply-input-${escapeHTML(q.id)}">Write a reply</label>
                <input
                  class="form-input"
                  type="text"
                  id="reply-input-${escapeHTML(q.id)}"
                  placeholder="Write a reply..."
                  required
                >
                <button type="submit" class="btn btn--primary">Reply</button>
              </form>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function setupQuestionsControls() {
    const toggleBtn = document.getElementById("toggle-question-btn");
    const cancelBtn = document.getElementById("cancel-question-btn");
    const panel = document.getElementById("ask-question-panel");
    const form = document.getElementById("ask-question-form");
    const errorEl = document.getElementById("ask-question-error");

    function setPanelOpen(open) {
      panel.hidden = !open;
      toggleBtn.setAttribute("aria-expanded", String(open));
      if (open) {
        document.getElementById("question-title").focus();
      }
    }

    toggleBtn.addEventListener("click", function () {
      setPanelOpen(panel.hidden);
    });
    cancelBtn.addEventListener("click", function () {
      setPanelOpen(false);
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const title = document.getElementById("question-title").value.trim();
      const course = document.getElementById("question-course").value.trim().toUpperCase();
      const details = document.getElementById("question-details").value.trim();

      if (!title || !course || !details) {
        errorEl.textContent = "Please enter a question title, course tag, and details.";
        return;
      }

      errorEl.textContent = "";
      const user = getCurrentUser();
      state.questions.unshift({
        id: `q-${Date.now()}`,
        title: title,
        course: course,
        author: user.name || "Humber Student",
        date: getTodayISO(),
        details: details,
        upvotes: 1,
        upvoted: true,
        answered: false,
        replies: []
      });

      saveAppState(state);
      form.reset();
      setPanelOpen(false);
      renderAll();
      showToast("Question posted!");
    });
  }

  /* ------------------------------------------------------------------------
     Events & Assignments Checklists
     ------------------------------------------------------------------------ */
  function renderChecklistRowHTML(item, kind) {
    return `
      <li class="checklist-row ${item.completed ? "is-done" : ""}">
        <label class="checklist-row__label">
          <input
            type="checkbox"
            class="checklist-circle"
            data-check-kind="${kind}"
            data-check-id="${escapeHTML(item.id)}"
            ${item.completed ? "checked" : ""}
          >
          <span>
            <span class="checklist-row__title">${escapeHTML(item.title)}</span>
            <span class="checklist-row__details">${escapeHTML(item.details)}</span>
          </span>
        </label>
        <button
          type="button"
          class="icon-btn icon-btn--light ${item.bookmarked ? "icon-btn--active" : ""}"
          data-flag-kind="${kind}"
          data-flag-id="${escapeHTML(item.id)}"
          aria-label="${item.bookmarked ? "Remove bookmark flag" : "Flag or bookmark item"}"
          aria-pressed="${Boolean(item.bookmarked)}"
        >
          ${flagIconSVG(Boolean(item.bookmarked))}
        </button>
      </li>
    `;
  }

  function renderEvents() {
    const list = document.getElementById("events-list");
    const items = showBookmarkedEventsOnly
      ? state.events.filter(function (ev) {
          return ev.bookmarked;
        })
      : state.events;

    if (!items.length) {
      list.innerHTML = '<li class="empty-state">No bookmarked events yet.</li>';
      return;
    }

    list.innerHTML = items
      .map(function (ev) {
        return renderChecklistRowHTML(ev, "event");
      })
      .join("");
  }

  function renderAssignments() {
    const list = document.getElementById("assignments-list");
    if (!state.assignments.length) {
      list.innerHTML = '<li class="empty-state">No assignments listed yet.</li>';
      return;
    }

    list.innerHTML = state.assignments
      .map(function (as) {
        return renderChecklistRowHTML(as, "assignment");
      })
      .join("");
  }

  function setupChecklistControls() {
    const eventsFilterBtn = document.getElementById("events-filter-btn");
    eventsFilterBtn.addEventListener("click", function () {
      showBookmarkedEventsOnly = !showBookmarkedEventsOnly;
      eventsFilterBtn.setAttribute("aria-pressed", String(showBookmarkedEventsOnly));
      eventsFilterBtn.textContent = showBookmarkedEventsOnly ? "All Events" : "Bookmarked";
      renderEvents();
    });

    const toggleAssignBtn = document.getElementById("toggle-assignment-btn");
    const cancelAssignBtn = document.getElementById("cancel-assignment-btn");
    const assignPanel = document.getElementById("add-assignment-panel");
    const assignForm = document.getElementById("add-assignment-form");
    const assignError = document.getElementById("add-assignment-error");

    function setAssignOpen(open) {
      assignPanel.hidden = !open;
      toggleAssignBtn.setAttribute("aria-expanded", String(open));
      if (open) {
        document.getElementById("assignment-title").focus();
      }
    }

    toggleAssignBtn.addEventListener("click", function () {
      setAssignOpen(assignPanel.hidden);
    });
    cancelAssignBtn.addEventListener("click", function () {
      setAssignOpen(false);
    });

    assignForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const title = document.getElementById("assignment-title").value.trim();
      const details = document.getElementById("assignment-details").value.trim();

      if (!title || !details) {
        assignError.textContent = "Please enter both the assignment title and due date details.";
        return;
      }

      assignError.textContent = "";
      state.assignments.unshift({
        id: `as-${Date.now()}`,
        title: title,
        details: details,
        completed: false,
        bookmarked: false
      });

      saveAppState(state);
      assignForm.reset();
      setAssignOpen(false);
      renderAll();
      showToast("Assignment added!");
    });
  }

  /* ------------------------------------------------------------------------
     Delegated Interactions
     ------------------------------------------------------------------------ */
  function setupDelegatedActions() {
    const main = document.getElementById("dashboard-main");

    main.addEventListener("click", function (event) {
      const bookmarkBtn = event.target.closest("[data-bookmark-id]");
      if (bookmarkBtn) {
        toggleBookmark(bookmarkBtn.dataset.bookmarkId);
        return;
      }

      const viewNoteBtn = event.target.closest("[data-view-note]");
      if (viewNoteBtn) {
        openNoteModal(viewNoteBtn.dataset.viewNote);
        return;
      }

      const jumpQuestionsBtn = event.target.closest("[data-jump-questions]");
      if (jumpQuestionsBtn) {
        switchTab("questions");
        return;
      }

      const upvoteBtn = event.target.closest("[data-upvote-id]");
      if (upvoteBtn) {
        const q = state.questions.find(function (item) {
          return item.id === upvoteBtn.dataset.upvoteId;
        });
        if (q) {
          q.upvoted = !q.upvoted;
          q.upvotes = Math.max(0, (q.upvotes || 0) + (q.upvoted ? 1 : -1));
          saveAppState(state);
          renderQuestions();
        }
        return;
      }

      const answeredBtn = event.target.closest("[data-answered-id]");
      if (answeredBtn) {
        const q = state.questions.find(function (item) {
          return item.id === answeredBtn.dataset.answeredId;
        });
        if (q) {
          q.answered = !q.answered;
          saveAppState(state);
          renderAll();
          showToast(q.answered ? "Marked as answered" : "Reopened question");
        }
        return;
      }

      const flagBtn = event.target.closest("[data-flag-id]");
      if (flagBtn) {
        const list = flagBtn.dataset.flagKind === "event" ? state.events : state.assignments;
        const item = list.find(function (entry) {
          return entry.id === flagBtn.dataset.flagId;
        });
        if (item) {
          item.bookmarked = !item.bookmarked;
          saveAppState(state);
          renderAll();
          showToast(item.bookmarked ? "Flagged item" : "Flag removed");
        }
      }
    });

    main.addEventListener("change", function (event) {
      const checkbox = event.target.closest("[data-check-id]");
      if (!checkbox) return;

      const list = checkbox.dataset.checkKind === "event" ? state.events : state.assignments;
      const item = list.find(function (entry) {
        return entry.id === checkbox.dataset.checkId;
      });
      if (item) {
        item.completed = checkbox.checked;
        saveAppState(state);
        renderAll();
      }
    });

    main.addEventListener("submit", function (event) {
      const replyForm = event.target.closest("[data-reply-form]");
      if (!replyForm) return;
      event.preventDefault();

      const qId = replyForm.dataset.replyForm;
      const input = replyForm.querySelector("input");
      const text = input.value.trim();
      if (!text) return;

      const question = state.questions.find(function (item) {
        return item.id === qId;
      });
      if (!question) return;

      const user = getCurrentUser();
      if (!Array.isArray(question.replies)) {
        question.replies = [];
      }
      question.replies.push({
        id: `r-${Date.now()}`,
        author: user.name || "Humber Student",
        date: getTodayISO(),
        text: text
      });

      saveAppState(state);
      renderQuestions();
      showToast("Reply posted!");
    });
  }

  function renderAll() {
    renderHome();
    renderNotes();
    renderQuestions();
    renderEvents();
    renderAssignments();
  }

  document.addEventListener("DOMContentLoaded", async function () {
    state = await loadAppState();

    renderStudentProfile();
    renderNotifications();
    populateNoteDropdowns();

    setupTopbarControls();
    setupTabs();
    setupNotesControls();
    setupQuestionsControls();
    setupChecklistControls();
    setupModal();
    setupDelegatedActions();

    renderAll();
    switchTab(activeTab);
  });
})();
