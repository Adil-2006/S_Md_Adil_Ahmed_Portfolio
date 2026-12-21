export function filterProjects(projects, category, query) {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  return projects.filter((project) => {
    const matchesCategory = category === "all" || project.categories.includes(category);
    const searchableText = [
      project.title,
      project.category,
      project.summary,
      project.problem,
      ...project.technologies
    ].join(" ").toLocaleLowerCase();
    return matchesCategory && (!normalizedQuery || searchableText.includes(normalizedQuery));
  });
}
