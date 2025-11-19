import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useProjectStore } from '../store/projectStore';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import type { Project } from '../types';
import ProjectModal from '../components/ProjectModal';

const ProjectsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { projects, fetchProjects, deleteProject } = useProjectStore();
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  useEffect(() => {
    if (user) {
      fetchProjects(user.id);
    }
  }, [user, fetchProjects]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">Projects</h1>
          <p className="text-neutral-600 mt-1">{projects.length} projects</p>
        </div>
        <button
          onClick={() => {
            setEditingProject(null);
            setShowModal(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} />
          New Project
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map(project => (
          <div 
            key={project.project_id} 
            className="card cursor-pointer hover:shadow-xl transition-all group"
            onClick={() => navigate(`/projects/${project.project_id}`)}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <h3 className="font-semibold text-neutral-900 group-hover:text-primary-600 transition-colors">{project.title}</h3>
                <span className={`inline-block mt-2 text-xs px-2 py-1 rounded-full ${
                  project.status === 'in-progress' ? 'bg-green-100 text-green-700' :
                  project.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                  project.status === 'planning' ? 'bg-purple-100 text-purple-700' :
                  'bg-gray-100 text-gray-600'
                }`}>
                  {project.status === 'in-progress' ? '⚡ In Progress' :
                   project.status === 'completed' ? '✅ Completed' :
                   project.status === 'planning' ? '📋 Planning' :
                   '⏸️ On Hold'}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingProject(project);
                    setShowModal(true);
                  }}
                  className="text-neutral-400 hover:text-primary-600"
                >
                  <Edit2 size={16} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteProject(project.project_id);
                  }}
                  className="text-neutral-400 hover:text-red-600"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            {project.description && (
              <p className="text-sm text-neutral-600 mb-4 line-clamp-2">
                {project.description}
              </p>
            )}

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-neutral-600">Progress</span>
                <span className="font-medium text-neutral-900">{project.progress}%</span>
              </div>
              <div className="w-full bg-neutral-100 rounded-full h-2">
                <div
                  className="bg-primary-600 h-2 rounded-full transition-all"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
            </div>

            {project.deadline && (
              <div className="mt-4 text-sm text-neutral-600">
                Due: {new Date(project.deadline).toLocaleDateString()}
              </div>
            )}
          </div>
        ))}
      </div>

      {projects.length === 0 && (
        <div className="card text-center py-12">
          <p className="text-neutral-500">No projects yet</p>
        </div>
      )}

      {/* Project Modal */}
      {showModal && (
        <ProjectModal
          project={editingProject}
          onClose={() => {
            setShowModal(false);
            setEditingProject(null);
          }}
        />
      )}
    </div>
  );
};

export default ProjectsPage;
