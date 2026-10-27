const storageKey = 'fieldnotes-resume-draft-v1';
const form = document.querySelector('#resume-form');
const steps = [...document.querySelectorAll('.step')];
const panels = [...document.querySelectorAll('.form-step')];
const experienceList = document.querySelector('#experience-list');
const educationList = document.querySelector('#education-list');
const saveStatus = document.querySelector('#save-status');
let saveTimer;

function textField(name) {
  return form.elements.namedItem(name).value.trim();
}

function entryValues(list) {
  return [...list.querySelectorAll('.entry-card')].map((card) => {
    const values = {};
    card.querySelectorAll('[data-key]').forEach((field) => {
      values[field.dataset.key] = field.value.trim();
    });
    return values;
  });
}

function collectDraft() {
  return {
    profile: {
      name: textField('name'),
      email: textField('email'),
      phone: textField('phone'),
      location: textField('location'),
      summary: textField('summary'),
      skills: textField('skills'),
    },
    experience: entryValues(experienceList),
    education: entryValues(educationList),
  };
}

function addEntry(type, values = {}) {
  const list = type === 'experience' ? experienceList : educationList;
  const template = document.querySelector(`#${type}-template`);
  const card = template.content.firstElementChild.cloneNode(true);
  card.querySelectorAll('[data-key]').forEach((field) => {
    field.value = values[field.dataset.key] || '';
  });
  list.append(card);
}

function setStep(name) {
  panels.forEach((panel) => {
    const isActive = panel.dataset.panel === name;
    panel.hidden = !isActive;
    panel.classList.toggle('active', isActive);
  });
  steps.forEach((step) => {
    const isActive = step.dataset.step === name;
    step.classList.toggle('active', isActive);
    if (isActive) step.setAttribute('aria-current', 'step');
    else step.removeAttribute('aria-current');
  });
}

function setPreviewText(element, value, fallback) {
  element.textContent = value || fallback;
  element.classList.toggle('preview-placeholder', !value);
}

function renderContact(profile) {
  const contact = document.querySelector('#preview-contact');
  const items = [profile.email, profile.phone, profile.location].filter(Boolean);
  contact.replaceChildren();
  if (!items.length) {
    contact.textContent = 'Your email · Your phone · Your location';
    contact.classList.add('preview-placeholder');
    return;
  }
  contact.classList.remove('preview-placeholder');
  items.forEach((item, index) => {
    if (index) {
      const separator = document.createElement('span');
      separator.className = 'contact-separator';
      separator.textContent = '·';
      contact.append(separator);
    }
    const value = document.createElement('span');
    value.textContent = item;
    contact.append(value);
  });
}

function renderExperience(entries) {
  const container = document.querySelector('#preview-experience');
  container.replaceChildren();
  const filled = entries.filter((entry) => entry.role || entry.organization || entry.details);
  if (!filled.length) {
    const placeholder = document.createElement('p');
    placeholder.className = 'preview-placeholder';
    placeholder.textContent = 'Your experience will appear here.';
    container.append(placeholder);
    return false;
  }

  filled.forEach((entry) => {
    const article = document.createElement('article');
    article.className = 'resume-entry';
    const top = document.createElement('div');
    top.className = 'resume-entry-top';
    const role = document.createElement('strong');
    role.textContent = entry.role || entry.organization;
    top.append(role);
    const dates = [entry.start, entry.end].filter(Boolean).join(' – ');
    if (dates) {
      const date = document.createElement('span');
      date.textContent = dates;
      top.append(date);
    }
    article.append(top);

    const meta = [entry.organization, entry.location].filter(Boolean).join(' · ');
    if (meta && entry.role) {
      const metaLine = document.createElement('p');
      metaLine.className = 'resume-entry-meta';
      metaLine.textContent = meta;
      article.append(metaLine);
    }
    const details = (entry.details || '').split('\n').map((line) => line.trim()).filter(Boolean);
    if (details.length) {
      const list = document.createElement('ul');
      list.className = 'resume-bullets';
      details.forEach((detail) => {
        const item = document.createElement('li');
        item.textContent = detail;
        list.append(item);
      });
      article.append(list);
    }
    container.append(article);
  });
  return true;
}

function renderEducation(entries) {
  const container = document.querySelector('#preview-education');
  container.replaceChildren();
  const filled = entries.filter((entry) => entry.school || entry.details);
  if (!filled.length) {
    const placeholder = document.createElement('p');
    placeholder.className = 'preview-placeholder';
    placeholder.textContent = 'Your education will appear here.';
    container.append(placeholder);
    return false;
  }

  filled.forEach((entry) => {
    const article = document.createElement('article');
    article.className = 'resume-entry';
    const top = document.createElement('div');
    top.className = 'resume-entry-top';
    const school = document.createElement('strong');
    school.textContent = entry.school || entry.details;
    top.append(school);
    if (entry.graduation) {
      const graduation = document.createElement('span');
      graduation.textContent = entry.graduation;
      top.append(graduation);
    }
    article.append(top);
    const meta = [entry.location, entry.details].filter((value) => value && value !== entry.school).join(' · ');
    if (meta) {
      const metaLine = document.createElement('p');
      metaLine.className = 'resume-entry-meta';
      metaLine.textContent = meta;
      article.append(metaLine);
    }
    container.append(article);
  });
  return true;
}

function render() {
  const draft = collectDraft();
  setPreviewText(document.querySelector('#preview-name'), draft.profile.name, 'Your Name');
  renderContact(draft.profile);
  setPreviewText(document.querySelector('#preview-summary'), draft.profile.summary, 'Your summary will appear here.');
  const hasExperience = renderExperience(draft.experience);
  const hasEducation = renderEducation(draft.education);
  const skillItems = draft.profile.skills.split(',').map((skill) => skill.trim()).filter(Boolean);
  const skillsPreview = document.querySelector('#preview-skills');
  setPreviewText(skillsPreview, skillItems.join(' · '), 'Your skills will appear here.');

  document.querySelector('#preview-summary-section').classList.toggle('empty-section', !draft.profile.summary);
  document.querySelector('#preview-experience-section').classList.toggle('empty-section', !hasExperience);
  document.querySelector('#preview-education-section').classList.toggle('empty-section', !hasEducation);
  document.querySelector('#preview-skills-section').classList.toggle('empty-section', !skillItems.length);

  const complete = [
    Boolean(draft.profile.name && draft.profile.summary),
    hasExperience,
    hasEducation,
    skillItems.length > 0,
  ].filter(Boolean).length;
  const progress = Math.round((complete / 4) * 100);
  document.querySelector('#progress-number').textContent = `${progress}%`;
  document.querySelector('.progress-ring').setAttribute('aria-label', `Resume ${progress}% ready`);
  document.querySelectorAll('[data-count="summary"]').forEach((counter) => {
    counter.textContent = `${draft.profile.summary.length} / 400`;
  });
}

function saveDraft() {
  saveStatus.lastChild.textContent = ' Saving…';
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(collectDraft()));
      saveStatus.lastChild.textContent = ' Draft saved';
    } catch {
      saveStatus.lastChild.textContent = ' Could not save';
    }
  }, 250);
}

function restoreDraft() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (!saved || typeof saved !== 'object') {
      addEntry('experience');
      addEntry('education');
      return;
    }
    const profile = saved.profile || {};
    Object.entries(profile).forEach(([name, value]) => {
      const field = form.elements.namedItem(name);
      if (field && typeof value === 'string') field.value = value;
    });
    const experiences = Array.isArray(saved.experience) ? saved.experience : [];
    const education = Array.isArray(saved.education) ? saved.education : [];
    experiences.forEach((entry) => addEntry('experience', entry));
    education.forEach((entry) => addEntry('education', entry));
  } catch {
    localStorage.removeItem(storageKey);
    addEntry('experience');
    addEntry('education');
  }
}

steps.forEach((step) => step.addEventListener('click', () => setStep(step.dataset.step)));
document.querySelectorAll('[data-next]').forEach((button) => button.addEventListener('click', () => setStep(button.dataset.next)));
document.querySelectorAll('[data-back]').forEach((button) => button.addEventListener('click', () => setStep(button.dataset.back)));
document.querySelectorAll('[data-add]').forEach((button) => {
  button.addEventListener('click', () => {
    addEntry(button.dataset.add);
    render();
    saveDraft();
  });
});

form.addEventListener('input', () => {
  render();
  saveDraft();
});
form.addEventListener('click', (event) => {
  const removeButton = event.target.closest('.remove-entry');
  if (!removeButton) return;
  removeButton.closest('.entry-card').remove();
  render();
  saveDraft();
});

document.querySelectorAll('#print-resume, #print-resume-bottom').forEach((button) => {
  button.addEventListener('click', () => window.print());
});
document.querySelector('#clear-draft').addEventListener('click', () => {
  if (!window.confirm('Clear this resume draft from this browser?')) return;
  localStorage.removeItem(storageKey);
  form.reset();
  experienceList.replaceChildren();
  educationList.replaceChildren();
  addEntry('experience');
  addEntry('education');
  setStep('profile');
  render();
  saveStatus.lastChild.textContent = ' Draft cleared';
});

restoreDraft();
render();
