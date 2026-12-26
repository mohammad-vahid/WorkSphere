import { useEffect, useRef, useState } from "react";
import api from "./api";
import "./App.css";

import Chat from "./chat/Chat";

function App() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem("worksphere_theme") || "dark",
  );

  const [tasks, setTasks] = useState([]);

  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem("worksphere_user");

    try {
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [activePage, setActivePage] = useState("Dashboard");
  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [notificationPreferences, setNotificationPreferences] = useState({
    taskAssignments: true,
    taskUpdates: true,
    projectUpdates: true,
    commentsAndMessages: true,
  });
  const loadNotificationPreferences = async () => {
    try {
      const response = await api.get("/notifications/preferences");
      setNotificationPreferences(response.data);
    } catch (error) {
      console.error("Failed to load notification preferences:", error);
    }
  };
  const handleNotificationPreferenceChange = async (preference, value) => {
    const updatedPreferences = {
      ...notificationPreferences,
      [preference]: value,
    };

    setNotificationPreferences(updatedPreferences);
    setIsSavingPreferences(true);
    setPreferencesMessage("");

    try {
      const response = await api.patch("/notifications/preferences", {
        [preference]: value,
      });

      setNotificationPreferences(response.data);
      setPreferencesMessage("Notification preferences saved successfully.");
    } catch (error) {
      setNotificationPreferences(notificationPreferences);
      setPreferencesMessage(
        error.response?.data?.message ||
          "Failed to save notification preferences.",
      );
    } finally {
      setIsSavingPreferences(false);
    }
  };

  const [preferencesMessage, setPreferencesMessage] = useState("");
  const [isSavingPreferences, setIsSavingPreferences] = useState(false);

  // Keep your remaining existing states and code below this line.

  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [expandedSetting, setExpandedSetting] = useState("");
  const [noteMessage, setNoteMessage] = useState("");
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [notes, setNotes] = useState([]);
  const [noteSearch, setNoteSearch] = useState("");
  const [bookmarks, setBookmarks] = useState([]);
  const [bookmarkMessage, setBookmarkMessage] = useState("");

  const [taskChecklists, setTaskChecklists] = useState({});
  const [checklistInputs, setChecklistInputs] = useState({});
  const [expandedChecklists, setExpandedChecklists] = useState({});
  const [employeeView, setEmployeeView] = useState("list");
  const [projectView, setProjectView] = useState("list");
  const [reviewView, setReviewView] = useState("list");
  const [taskView, setTaskView] = useState("list");
  const [expandedMenu, setExpandedMenu] = useState("");
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [editedEmployeeName, setEditedEmployeeName] = useState("");
  const profileMenuRef = useRef(null);
  const [notificationPinned, setNotificationPinned] = useState(false);
  const [hasNewNotification, setHasNewNotification] = useState(false);

  const previousNotificationIds = useRef(null);
  const [loginEmail, setLoginEmail] = useState("");
  const [newEmployeeLevel, setNewEmployeeLevel] = useState("Intern");
  const [credentialsEmployeeId, setCredentialsEmployeeId] = useState("");
  const [credentialsEmail, setCredentialsEmail] = useState("");
  const [credentialsPassword, setCredentialsPassword] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [highlightedTaskId, setHighlightedTaskId] = useState(null);
  const [taskSearch, setTaskSearch] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [deletedNotes, setDeletedNotes] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [taskStatusFilter, setTaskStatusFilter] = useState("All");
  const [taskPriorityFilter, setTaskPriorityFilter] = useState("All");
  const [taskSort, setTaskSort] = useState("newest");
  const [activeDashboardFilter, setActiveDashboardFilter] = useState(null);

  const [taskOverdueOnly, setTaskOverdueOnly] = useState(false);
  const [reviewStatusFilter, setReviewStatusFilter] = useState("All");
  const [editingTaskData, setEditingTaskData] = useState({
    title: "",
    employeeId: "",
    projectId: "",
    priority: "Medium",
  });
  const [employees, setEmployees] = useState([]);
  const [projects, setProjects] = useState([]);
  const [dashboardOverview, setDashboardOverview] = useState(null);
  const [projectStatistics, setProjectStatistics] = useState([]);
  const [employeeStatistics, setEmployeeStatistics] = useState([]);

  const [showLevelModal, setShowLevelModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [selectedProfessionalLevel, setSelectedProfessionalLevel] =
    useState("");
  const [levelChangeReason, setLevelChangeReason] = useState("");

  const [showMentorModal, setShowMentorModal] = useState(false);
  const [selectedMentorEmployee, setSelectedMentorEmployee] = useState(null);
  const [mentorChangeReason, setMentorChangeReason] = useState("");

  const [employeeHistory, setEmployeeHistory] = useState([]);
  const [selectedEmployeeHistory, setSelectedEmployeeHistory] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [newTask, setNewTask] = useState({
    title: "",
    projectId: "",
    employeeId: "",
    priority: "Medium",
  });
  const [newEmployeeName, setNewEmployeeName] = useState("");
  const [newProjectName, setNewProjectName] = useState("");
  const [newSubmission, setNewSubmission] = useState({
    taskId: "",
    code: "",
  });
  const [newReview, setNewReview] = useState({
    submissionId: "",
    feedback: "",
  });
  const [submissionSearch, setSubmissionSearch] = useState("");
  const [submissionFilter, setSubmissionFilter] = useState("All");
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [deleteConfirmation, setDeleteConfirmation] = useState(null);
  const filteredNotes = notes.filter((note) => {
    const search = noteSearch.toLowerCase().trim();

    return (
      note.title.toLowerCase().includes(search) ||
      note.content.toLowerCase().includes(search)
    );
  });
  const loadTaskChecklists = async (taskId) => {
    try {
      const response = await api.get(`/tasks/${taskId}/checklists`);

      setTaskChecklists((previous) => ({
        ...previous,
        [taskId]: response.data,
      }));
    } catch (error) {
      console.error("Could not load task checklists:", error);
    }
  };
  const handleUpdateProfile = async (event) => {
    event.preventDefault();

    const name = profileName.trim();
    const email = profileEmail.trim();

    if (!name || !email) {
      setProfileMessage("Name and email are required.");
      return;
    }

    try {
      setIsSavingProfile(true);
      setProfileMessage("");

      const response = await api.patch("/auth/profile", {
        name,
        email,
      });

      const updatedUser = {
        ...currentUser,
        ...response.data,
      };

      localStorage.setItem("worksphere_user", JSON.stringify(updatedUser));

      setCurrentUser(updatedUser);
      setProfileMessage("Profile updated successfully!");
    } catch (error) {
      setProfileMessage(
        error.response?.data?.message || "Could not update your profile.",
      );
    } finally {
      setIsSavingProfile(false);
    }
  };
  const handleChangePassword = async (event) => {
    event.preventDefault();

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      setPasswordMessage("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordMessage("New password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setPasswordMessage("New passwords do not match.");
      return;
    }

    try {
      setIsChangingPassword(true);
      setPasswordMessage("");

      const response = await api.patch("/auth/change-password", {
        currentPassword,
        newPassword,
      });

      setPasswordMessage(
        response.data.message || "Password changed successfully!",
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (error) {
      setPasswordMessage(
        error.response?.data?.message || "Could not change password.",
      );
    } finally {
      setIsChangingPassword(false);
    }
  };
  const loadProfile = () => {
    if (!currentUser) return;

    setProfileName(currentUser.name || "");
    setProfileEmail(currentUser.email || "");
    setProfileMessage("");
  };
  const toggleTaskChecklist = async (taskId) => {
    const isExpanded = expandedChecklists[taskId];

    setExpandedChecklists((previous) => ({
      ...previous,
      [taskId]: !previous[taskId],
    }));

    if (!isExpanded && taskChecklists[taskId] === undefined) {
      await loadTaskChecklists(taskId);
    }
  };
  const handleAddChecklist = async (taskId) => {
    const title = (checklistInputs[taskId] || "").trim();

    if (!title) return;

    try {
      await api.post(`/tasks/${taskId}/checklists`, { title });

      setChecklistInputs((previous) => ({
        ...previous,
        [taskId]: "",
      }));

      await loadTaskChecklists(taskId);

      setSuccessMessage("Checklist item added successfully!");
      setErrorMessage("");
    } catch (error) {
      console.error(error);

      setErrorMessage(
        error.response?.data?.message || "Could not add checklist item.",
      );
      setSuccessMessage("");
    }
  };

  const handleToggleChecklistItem = async (item) => {
    try {
      await api.patch(`/tasks/checklists/${item.id}`, {
        isCompleted: !item.isCompleted,
      });

      await loadTaskChecklists(item.taskId);
    } catch (error) {
      console.error(error);

      setErrorMessage(
        error.response?.data?.message || "Could not update checklist item.",
      );
      setSuccessMessage("");
    }
  };
  const handleEditChecklist = async (item) => {
    const newTitle = window.prompt("Edit checklist item:", item.title);

    if (newTitle === null) return;

    if (!newTitle.trim()) {
      setErrorMessage("Checklist title cannot be empty.");
      setSuccessMessage("");
      return;
    }

    try {
      await api.patch(`/tasks/checklists/${item.id}`, {
        title: newTitle.trim(),
      });

      await loadTaskChecklists(item.taskId);

      setSuccessMessage("Checklist item updated successfully!");
      setErrorMessage("");
    } catch (error) {
      console.error(error);

      setErrorMessage(
        error.response?.data?.message || "Could not edit checklist item.",
      );
      setSuccessMessage("");
    }
  };
  const handleDeleteChecklist = async (item) => {
    if (!window.confirm(`Delete "${item.title}"?`)) return;

    try {
      await api.delete(`/tasks/checklists/${item.id}`);

      await loadTaskChecklists(item.taskId);

      setSuccessMessage("Checklist item deleted successfully!");
      setErrorMessage("");
    } catch (error) {
      console.error(error);

      setErrorMessage(
        error.response?.data?.message || "Could not delete checklist item.",
      );
      setSuccessMessage("");
    }
  };

  const fetchBookmarks = async () => {
    try {
      const response = await api.get("/bookmarks");
      setBookmarks(response.data);
    } catch (error) {
      console.error("Error fetching bookmarks:", error);
      setBookmarkMessage("Failed to load bookmarks.");
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();

    const email = loginEmail.trim();
    const password = loginPassword;

    if (!email) {
      setErrorMessage("Email is required.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    if (!password) {
      setErrorMessage("Password is required.");
      return;
    }

    if (password.length > 72) {
      setErrorMessage("Password cannot exceed 72 characters.");
      return;
    }

    try {
      setIsLoggingIn(true);
      setErrorMessage("");
      setSuccessMessage("");

      const response = await api.post("/auth/login", {
        email,
        password,
      });

      localStorage.setItem("worksphere_token", response.data.access_token);

      localStorage.setItem(
        "worksphere_user",
        JSON.stringify(response.data.employee),
      );

      setCurrentUser(response.data.employee);
      setLoginPassword("");
      setSuccessMessage("Login successful!");
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          "Login failed. Check your credentials.",
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      const [notificationsResponse, countResponse] = await Promise.all([
        api.get("/notifications"),
        api.get("/notifications/unread-count"),
      ]);

      const newNotifications = notificationsResponse.data;

      if (previousNotificationIds.current !== null) {
        const previousIds = previousNotificationIds.current;

        const hasNew = newNotifications.some(
          (notification) => !previousIds.includes(notification.id),
        );

        if (hasNew) {
          setHasNewNotification(true);
        }
      }

      previousNotificationIds.current = newNotifications.map(
        (notification) => notification.id,
      );

      setNotifications(newNotifications);
      setUnreadCount(countResponse.data);
    } catch (error) {
      console.error("Failed to load notifications:", error);
    }
  };
  const markNotificationAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      await fetchNotifications();
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  const markAllNotificationsAsRead = async () => {
    try {
      await api.patch("/notifications/read-all");
      await fetchNotifications();
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    }
  };
  const fetchNotes = async () => {
    try {
      const response = await api.get("/notes");
      setNotes(response.data);
    } catch (error) {
      console.error("Error fetching notes:", error);
    }
  };
  const fetchDeletedNotes = async () => {
    try {
      const response = await api.get("/notes/deleted");
      setDeletedNotes(response.data);
    } catch (error) {
      console.error("Error fetching deleted notes:", error);
    }
  };
  const handleDeleteNote = async (noteId) => {
    try {
      await api.delete(`/notes/${noteId}`);

      setNoteMessage("Note deleted successfully!");
      await fetchNotes();
    } catch (error) {
      console.error("Error deleting note:", error);

      setNoteMessage(error.response?.data?.message || "Failed to delete note.");
    }
  };
  const handleRestoreNote = async (noteId) => {
    try {
      await api.post(`/notes/${noteId}/restore`);

      setNoteMessage("Note restored successfully!");

      await fetchNotes();
      await fetchDeletedNotes();
    } catch (error) {
      console.error("Error restoring note:", error);

      setNoteMessage(
        error.response?.data?.message || "Failed to restore note.",
      );
    }
  };
  const handleEditNote = (note) => {
    setEditingNoteId(note.id);
    setNoteTitle(note.title);
    setNoteContent(note.content);
    setIsEditingNote(true);
    setNoteMessage("");
  };
  const handleUpdateNote = async (e) => {
    e.preventDefault();

    if (!noteTitle.trim() || !noteContent.trim()) {
      setNoteMessage("Please enter both a title and content.");
      return;
    }

    try {
      await api.patch(`/notes/${editingNoteId}`, {
        title: noteTitle.trim(),
        content: noteContent.trim(),
      });

      setNoteTitle("");
      setNoteContent("");
      setEditingNoteId(null);
      setIsEditingNote(false);
      setNoteMessage("Note updated successfully!");

      await fetchNotes();
    } catch (error) {
      console.error("Error updating note:", error);

      setNoteMessage(error.response?.data?.message || "Failed to update note.");
    }
  };
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("worksphere_theme", theme);
  }, [theme]);
  useEffect(() => {
    if (currentUser && activePage === "Notes") {
      fetchNotes();
      fetchDeletedNotes();
    }
  }, [currentUser, activePage]);
  useEffect(() => {
    if (activePage !== "Tasks" || !highlightedTaskId) {
      return;
    }

    const taskElement = document.getElementById(`task-${highlightedTaskId}`);

    if (taskElement) {
      taskElement.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [activePage, highlightedTaskId, taskView]);

  useEffect(() => {
    if (currentUser && activePage === "Bookmarks") {
      fetchBookmarks();
    }
  }, [currentUser, activePage]);
  useEffect(() => {
    if (!currentUser) return;

    fetchNotifications();

    const interval = setInterval(() => {
      fetchNotifications();
    }, 30000);

    return () => clearInterval(interval);
  }, [currentUser]);
  const handleCreateNote = async (e) => {
    e.preventDefault();

    if (!noteTitle.trim() || !noteContent.trim()) {
      setNoteMessage("Please enter both a title and content.");
      return;
    }

    try {
      await api.post("/notes", {
        title: noteTitle.trim(),
        content: noteContent.trim(),
      });

      setNoteTitle("");
      setNoteContent("");
      setNoteMessage("Note created successfully!");

      await fetchNotes();
    } catch (error) {
      console.error("Error creating note:", error);

      setNoteMessage(error.response?.data?.message || "Failed to create note.");
    }
  };
  const handleBookmarkTask = async (taskId) => {
    try {
      await api.post("/bookmarks/tasks", {
        targetId: taskId,
      });

      setSuccessMessage("Task bookmarked successfully!");
      setErrorMessage("");
    } catch (error) {
      console.error("Error bookmarking task:", error);

      setErrorMessage(
        error.response?.data?.message || "Could not bookmark task.",
      );
      setSuccessMessage("");
    }
  };
  const handleBookmarkProject = async (projectId) => {
    try {
      await api.post("/bookmarks/projects", {
        targetId: projectId,
      });

      setSuccessMessage("Project bookmarked successfully!");
      setErrorMessage("");
    } catch (error) {
      console.error("Error bookmarking project:", error);

      setErrorMessage(
        error.response?.data?.message || "Could not bookmark project.",
      );
      setSuccessMessage("");
    }
  };
  const handleOpenOverdueTask = (taskId) => {
    setTaskView("list");
    setTaskStatusFilter("All");
    setTaskPriorityFilter("All");
    setTaskSearch("");
    setTaskSort("newest");
    setTaskOverdueOnly(false);
    setActiveDashboardFilter(null);
    setHighlightedTaskId(taskId);
    setActivePage("Tasks");
  };

  const handleLogout = () => {
    localStorage.removeItem("worksphere_token");
    localStorage.removeItem("worksphere_user");

    setCurrentUser(null);

    setTasks([]);
    setEmployees([]);
    setProjects([]);
    setSubmissions([]);
    setReviews([]);

    setSuccessMessage("");
    setErrorMessage("");
  };

  const refreshEmployees = async () => {
    const response = await api.get("/employees");
    setEmployees(response.data);
  };
  const refreshSubmissions = async () => {
    const response = await api.get("/submissions");
    setSubmissions(response.data);
  };

  const refreshDashboard = async () => {
    if (currentUser?.role !== "Manager") return;

    const [
      tasksResponse,
      overviewResponse,
      projectStatsResponse,
      employeeStatsResponse,
    ] = await Promise.all([
      api.get("/tasks"),
      api.get("/dashboard/overview"),
      api.get("/dashboard/projects"),
      api.get("/dashboard/employees"),
    ]);

    setTasks(tasksResponse.data);
    setDashboardOverview(overviewResponse.data);
    setProjectStatistics(projectStatsResponse.data);
    setEmployeeStatistics(employeeStatsResponse.data);
  };

  const handleSaveEmployeeEdit = async (event) => {
    event.preventDefault();

    if (!editedEmployeeName.trim()) {
      setErrorMessage("Employee name cannot be empty.");
      setSuccessMessage("");
      return;
    }

    try {
      await api.patch(`/employees/${editingEmployee.id}`, {
        name: editedEmployeeName.trim(),
      });

      const response = await api.get("/employees");
      setEmployees(response.data);

      setEditingEmployee(null);
      setEditedEmployeeName("");

      setSuccessMessage("Employee updated successfully!");
      setErrorMessage("");
    } catch (error) {
      console.error(error);

      setErrorMessage(
        error.response?.data?.message || "Could not update employee.",
      );

      setSuccessMessage("");
    }
  };

  const handlePromoteEmployee = (employee) => {
    setSelectedEmployee(employee);
    setSelectedProfessionalLevel(employee.professionalLevel || "Intern");
    setLevelChangeReason("");
    setShowLevelModal(true);
  };

  const handleSaveLevelChange = async (event) => {
    event.preventDefault();

    if (!selectedEmployee || !selectedProfessionalLevel) return;

    try {
      await api.patch(`/employees/${selectedEmployee.id}/promote`, {
        professionalLevel: selectedProfessionalLevel,
        reason: levelChangeReason,
      });

      await refreshEmployees();

      setShowLevelModal(false);
      setSelectedEmployee(null);
      setSelectedProfessionalLevel("");
      setLevelChangeReason("");

      setSuccessMessage("Professional level updated successfully!");
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Could not update professional level.",
      );
      setSuccessMessage("");
    }
  };

  const handleMentorChange = (employee) => {
    // Check eligibility before opening the Mentor modal
    if (
      !employee.isMentor &&
      !["Senior", "Expert"].includes(employee.professionalLevel)
    ) {
      setErrorMessage(
        `Only Senior and Expert employees can become Mentors. ${employee.name} is currently ${employee.professionalLevel || "Intern"}.`,
      );

      setSuccessMessage("");
      return;
    }

    setSelectedMentorEmployee(employee);
    setMentorChangeReason("");
    setShowMentorModal(true);

    setErrorMessage("");
  };

  const handleSaveMentorChange = async (event) => {
    event.preventDefault();

    if (!selectedMentorEmployee) return;

    const newMentorStatus = !selectedMentorEmployee.isMentor;

    try {
      await api.patch(`/employees/${selectedMentorEmployee.id}/mentor`, {
        isMentor: newMentorStatus,
        reason: mentorChangeReason,
      });

      await refreshEmployees();

      setShowMentorModal(false);
      setSelectedMentorEmployee(null);
      setMentorChangeReason("");

      setSuccessMessage(
        newMentorStatus
          ? "Mentor assigned successfully!"
          : "Mentor status removed successfully!",
      );

      setErrorMessage("");
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Could not update Mentor status.",
      );
      setSuccessMessage("");
    }
  };

  const handleViewEmployeeHistory = async (employee) => {
    console.log("View History clicked:", employee.id);

    try {
      const response = await api.get(`/employees/${employee.id}/history`);

      console.log("History API response:", response.data);

      setEmployeeHistory(response.data);
      setSelectedEmployeeHistory(employee);
      setErrorMessage("");
    } catch (error) {
      console.error("History loading failed:", error);

      setErrorMessage(
        error.response?.data?.message || "Could not load employee history.",
      );

      setSuccessMessage("");
    }
  };
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target)
      ) {
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("worksphere_theme", theme);
  }, [theme]);
  useEffect(() => {
    if (!currentUser) return;

    async function loadDashboard() {
      try {
        if (currentUser.role === "Manager") {
          const [
            tasksResponse,
            employeesResponse,
            projectsResponse,
            submissionsResponse,
            reviewsResponse,
            overviewResponse,
            projectStatsResponse,
            employeeStatsResponse,
          ] = await Promise.all([
            api.get("/tasks"),
            api.get("/employees"),
            api.get("/projects"),
            api.get("/submissions"),
            api.get("/reviews"),
            api.get("/dashboard/overview"),
            api.get("/dashboard/projects"),
            api.get("/dashboard/employees"),
          ]);

          setTasks(tasksResponse.data);
          setEmployees(employeesResponse.data);
          setProjects(projectsResponse.data);
          setSubmissions(submissionsResponse.data);
          setReviews(reviewsResponse.data);
          setDashboardOverview(overviewResponse.data);
          setProjectStatistics(projectStatsResponse.data);
          setEmployeeStatistics(employeeStatsResponse.data);
        } else {
          const tasksResponse = await api.get("/tasks/my-tasks");
          setTasks(tasksResponse.data);
        }
      } catch (error) {
        console.error("Dashboard loading error:", error);
        setErrorMessage("Could not load dashboard data.");
      }
    }

    loadDashboard();
  }, [currentUser]);
  useEffect(() => {
    if (activePage === "Settings") {
      loadProfile();
      loadNotificationPreferences();
    }
  }, [currentUser, activePage]);

  useEffect(() => {
    if (!successMessage && !errorMessage) {
      return;
    }

    const timer = setTimeout(() => {
      setSuccessMessage("");
      setErrorMessage("");
    }, 4000);

    return () => clearTimeout(timer);
  }, [successMessage, errorMessage]);

  const completedTasks = dashboardOverview
    ? dashboardOverview.completedTasks
    : tasks.filter((task) => task.status === "Completed").length;

  const todoTasks = dashboardOverview
    ? dashboardOverview.pendingTasks
    : tasks.filter((task) => task.status === "To Do").length;

  const inProgressTasks = dashboardOverview
    ? dashboardOverview.inProgressTasks
    : tasks.filter((task) => task.status === "In Progress").length;

  const pendingReviews = reviews.filter(
    (review) => review.reviewStatus === "Pending",
  ).length;
  const approvedReviews = reviews.filter(
    (review) => review.reviewStatus === "Approved",
  ).length;

  const reviewsNeedingChanges = reviews.filter(
    (review) => review.reviewStatus === "Needs Changes",
  ).length;

  const highPriorityTasks = tasks.filter(
    (task) => task.priority === "High",
  ).length;

  const totalTasks = dashboardOverview
    ? dashboardOverview.totalTasks
    : tasks.length;

  const completionRate =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
  const stats = [
    { title: "Total Tasks", value: totalTasks, filter: "All", page: "Tasks" },
    {
      title: "Completed",
      value: completedTasks,
      filter: "Completed",
      page: "Tasks",
    },
    { title: "To Do", value: todoTasks, filter: "To Do", page: "Tasks" },
    {
      title: "In Progress",
      value: inProgressTasks,
      filter: "In Progress",
      page: "Tasks",
    },
    {
      title: "Overdue Tasks",
      value: dashboardOverview?.overdueTasks ?? 0,
      overdue: true,
    },
    {
      title: "High Priority",
      value: highPriorityTasks,
      priorityFilter: "High",
      page: "Tasks",
    },
    { title: "Completion Rate", value: `${completionRate}%` },

    ...(currentUser?.role === "Manager"
      ? [
          {
            title: "Employees",
            value: dashboardOverview
              ? dashboardOverview.totalEmployees
              : employees.length,
          },
          {
            title: "Projects",
            value: dashboardOverview
              ? dashboardOverview.totalProjects
              : projects.length,
          },
          { title: "Submissions", value: submissions.length },
          {
            title: "Pending Reviews",
            value: pendingReviews,
            reviewFilter: "Pending",
          },
          {
            title: "Approved Reviews",
            value: approvedReviews,
            reviewFilter: "Approved",
          },
          {
            title: "Needs Changes",
            value: reviewsNeedingChanges,
            reviewFilter: "Needs Changes",
          },
        ]
      : []),
  ];

  const filteredSubmissions = submissions.filter((submission) => {
    const relatedReview = reviews.find(
      (review) => review.submission?.id === submission.id,
    );

    const status = relatedReview?.reviewStatus || "Pending";

    const searchText = submissionSearch.toLowerCase();

    const matchesSearch =
      submission.task?.title?.toLowerCase().includes(searchText) ||
      submission.employee?.name?.toLowerCase().includes(searchText);

    const matchesFilter =
      submissionFilter === "All" || status === submissionFilter;

    return matchesSearch && matchesFilter;
  });

  const filteredTasks = tasks.filter((task) => {
    const searchText = taskSearch.toLowerCase();

    const matchesSearch =
      task.title?.toLowerCase().includes(searchText) ||
      task.assignedTo?.name?.toLowerCase().includes(searchText) ||
      task.project?.name?.toLowerCase().includes(searchText);

    const matchesStatus =
      taskStatusFilter === "All" || task.status === taskStatusFilter;

    const matchesPriority =
      taskPriorityFilter === "All" || task.priority === taskPriorityFilter;

    let matchesOverdue = true;

    if (taskOverdueOnly) {
      if (!task.dueDate || task.status === "Completed") {
        matchesOverdue = false;
      } else {
        const dueDate = new Date(task.dueDate);
        const currentDate = new Date();

        dueDate.setHours(0, 0, 0, 0);
        currentDate.setHours(0, 0, 0, 0);

        matchesOverdue = dueDate < currentDate;
      }
    }

    return matchesSearch && matchesStatus && matchesPriority && matchesOverdue;
  });

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (taskSort === "newest") {
      return new Date(b.createdAt) - new Date(a.createdAt);
    }

    if (taskSort === "oldest") {
      return new Date(a.createdAt) - new Date(b.createdAt);
    }

    const priorityOrder = { High: 3, Medium: 2, Low: 1 };

    if (taskSort === "priority-high") {
      return (
        (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0)
      );
    }

    if (taskSort === "priority-low") {
      return (
        (priorityOrder[a.priority] || 0) - (priorityOrder[b.priority] || 0)
      );
    }

    return 0;
  });
  // Tasks that are overdue
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const overdueTaskList = tasks.filter((task) => {
    if (!task.dueDate || task.status === "Completed") {
      return false;
    }

    const dueDate = new Date(task.dueDate);
    dueDate.setHours(0, 0, 0, 0);

    return dueDate < today;
  });

  const filteredReviews = reviews.filter((review) => {
    return (
      reviewStatusFilter === "All" || review.reviewStatus === reviewStatusFilter
    );
  });
  if (!currentUser) {
    return (
      <div className="app-container">
        <div className="dashboard-section login-section">
          <h1>WorkSphere</h1>
          <h2>Welcome Back</h2>
          <p>Please log in to access your dashboard.</p>

          {errorMessage && <p className="error-message">{errorMessage}</p>}

          <form onSubmit={handleLogin} className="employee-form">
            <input
              type="email"
              placeholder="Email address"
              value={loginEmail}
              onChange={(event) => setLoginEmail(event.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Password"
              value={loginPassword}
              onChange={(event) => setLoginPassword(event.target.value)}
              required
            />

            <button type="submit" disabled={isLoggingIn}>
              {isLoggingIn ? "Logging in..." : "Log In"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <h2 className="sidebar-logo">WORKSPHERE ⚙</h2>

        {/* MAIN SECTION */}
        <p className="sidebar-label">MAIN</p>

        <nav className="sidebar-nav">
          <button
            className={activePage === "Dashboard" ? "active" : ""}
            onClick={() => setActivePage("Dashboard")}
          >
            🏠 Dashboard
          </button>

          {/* Tasks Dropdown */}
          <button
            className={activePage === "Tasks" ? "active" : ""}
            onClick={() =>
              setExpandedMenu(expandedMenu === "Tasks" ? "" : "Tasks")
            }
          >
            📋 Tasks <span>{expandedMenu === "Tasks" ? "⌃" : "⌄"}</span>
          </button>

          <div
            className={`sidebar-submenu ${
              expandedMenu === "Tasks" ? "open" : ""
            }`}
          >
            <button
              className={
                taskView === "list" && activePage === "Tasks" ? "active" : ""
              }
              onClick={() => {
                setTaskView("list");
                setActivePage("Tasks");
              }}
            >
              Task List
            </button>

            {currentUser.role === "Manager" && (
              <button
                className={
                  taskView === "add" && activePage === "Tasks" ? "active" : ""
                }
                onClick={() => {
                  setTaskView("add");
                  setActivePage("Tasks");
                }}
              >
                Add New Task
              </button>
            )}
          </div>

          {/* WORKSPACE SECTION */}
          <p className="sidebar-label">WORKSPACE</p>

          {currentUser.role === "Manager" && (
            <>
              {/* Projects Dropdown */}
              <button
                className={activePage === "Projects" ? "active" : ""}
                onClick={() =>
                  setExpandedMenu(expandedMenu === "Projects" ? "" : "Projects")
                }
              >
                📁 Projects{" "}
                <span>{expandedMenu === "Projects" ? "⌃" : "⌄"}</span>
              </button>

              <div
                className={`sidebar-submenu ${
                  expandedMenu === "Projects" ? "open" : ""
                }`}
              >
                <button
                  className={
                    projectView === "list" && activePage === "Projects"
                      ? "active"
                      : ""
                  }
                  onClick={() => {
                    setProjectView("list");
                    setActivePage("Projects");
                  }}
                >
                  Project List
                </button>

                <button
                  className={
                    projectView === "add" && activePage === "Projects"
                      ? "active"
                      : ""
                  }
                  onClick={() => {
                    setProjectView("add");
                    setActivePage("Projects");
                  }}
                >
                  Add New Project
                </button>
              </div>

              {/* Employees Dropdown */}
              <button
                className={activePage === "Employees" ? "active" : ""}
                onClick={() =>
                  setExpandedMenu(
                    expandedMenu === "Employees" ? "" : "Employees",
                  )
                }
              >
                👥 Employees{" "}
                <span>{expandedMenu === "Employees" ? "⌃" : "⌄"}</span>
              </button>

              <div
                className={`sidebar-submenu ${
                  expandedMenu === "Employees" ? "open" : ""
                }`}
              >
                <button
                  className={
                    employeeView === "list" && activePage === "Employees"
                      ? "active"
                      : ""
                  }
                  onClick={() => {
                    setEmployeeView("list");
                    setActivePage("Employees");
                  }}
                >
                  Employee List
                </button>

                <button
                  className={
                    employeeView === "add" && activePage === "Employees"
                      ? "active"
                      : ""
                  }
                  onClick={() => {
                    setEmployeeView("add");
                    setActivePage("Employees");
                  }}
                >
                  Add Employee
                </button>

                <button
                  className={
                    employeeView === "credentials" && activePage === "Employees"
                      ? "active"
                      : ""
                  }
                  onClick={() => {
                    setEmployeeView("credentials");
                    setActivePage("Employees");
                  }}
                >
                  Assign Login Credentials
                </button>
              </div>
            </>
          )}

          <button
            className={activePage === "Chat" ? "active" : ""}
            onClick={() => setActivePage("Chat")}
          >
            💬 Chat
          </button>
          <button
            className={activePage === "Notes" ? "active" : ""}
            onClick={() => setActivePage("Notes")}
          >
            📝 Notes
          </button>
          <button
            className={activePage === "Bookmarks" ? "active" : ""}
            onClick={() => setActivePage("Bookmarks")}
          >
            🔖 Bookmarks
          </button>

          {currentUser.role === "Employee" && (
            <button
              className={activePage === "Submit Code" ? "active" : ""}
              onClick={() => setActivePage("Submit Code")}
            >
              💻 Submit Code
            </button>
          )}

          {/* MANAGEMENT SECTION */}
          {currentUser.role === "Manager" && (
            <>
              <p className="sidebar-label">MANAGEMENT</p>

              <button
                className={activePage === "Submissions" ? "active" : ""}
                onClick={() => setActivePage("Submissions")}
              >
                📥 Submissions
              </button>

              {/* Code Reviews Dropdown */}
              <button
                className={activePage === "Code Reviews" ? "active" : ""}
                onClick={() =>
                  setExpandedMenu(
                    expandedMenu === "Code Reviews" ? "" : "Code Reviews",
                  )
                }
              >
                📝 Code Reviews{" "}
                <span>{expandedMenu === "Code Reviews" ? "⌃" : "⌄"}</span>
              </button>

              <div
                className={`sidebar-submenu ${
                  expandedMenu === "Code Reviews" ? "open" : ""
                }`}
              >
                <button
                  className={
                    reviewView === "submit" && activePage === "Code Reviews"
                      ? "active"
                      : ""
                  }
                  onClick={() => {
                    setReviewView("submit");
                    setActivePage("Code Reviews");
                  }}
                >
                  Review Submitted Code
                </button>

                <button
                  className={
                    reviewView === "list" && activePage === "Code Reviews"
                      ? "active"
                      : ""
                  }
                  onClick={() => {
                    setReviewView("list");
                    setActivePage("Code Reviews");
                  }}
                >
                  All Reviews
                </button>
              </div>
            </>
          )}
          <p className="sidebar-label">PREFERENCES</p>

          <button
            className={activePage === "Settings" ? "active" : ""}
            onClick={() => setActivePage("Settings")}
          >
            ⚙️ Settings
          </button>
        </nav>
      </aside>

      <main className="main-content">
        {(successMessage || errorMessage) && (
          <div className="notification-container">
            <div
              className={`glass-notification ${
                errorMessage ? "notification-error" : "notification-success"
              }`}
            >
              <div className="notification-icon">
                {errorMessage ? "✕" : "✓"}
              </div>

              <div className="notification-content">
                <strong>{errorMessage ? "Error" : "Success"}</strong>
                <p>{errorMessage || successMessage}</p>
              </div>
            </div>
          </div>
        )}

        <header className="dashboard-header">
          <div className="header-main">
            {/* Page title and breadcrumb */}
            <div className="header-heading">
              <div className="header-breadcrumb">
                <span>WORKSPHERE ⚙</span>
                <span className="breadcrumb-separator">/</span>
                <span className="breadcrumb-current">{activePage}</span>
              </div>

              <h1>
                {activePage === "Dashboard"
                  ? "Task Management System"
                  : activePage}
              </h1>

              <p className="header-description">
                Manage tasks, track progress, and review JavaScript submissions.
              </p>
            </div>

            {/* Header actions */}
            <div className="header-actions">
              {/* Notifications */}
              <div
                className="notification-menu"
                onMouseEnter={() => setShowNotifications(true)}
                onMouseLeave={() => {
                  if (!notificationPinned) {
                    setShowNotifications(false);
                  }
                }}
              >
                <button
                  type="button"
                  className="notification-bell"
                  onClick={() => {
                    const nextState = !notificationPinned;

                    setNotificationPinned(nextState);
                    setShowNotifications(nextState || true);

                    if (nextState) {
                      setHasNewNotification(false);
                    }
                  }}
                >
                  🔔
                  {unreadCount > 0 && (
                    <span className="notification-badge">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                  {hasNewNotification && (
                    <span className="notification-live-indicator"></span>
                  )}
                </button>

                {showNotifications && (
                  <div className="notification-dropdown">
                    <div className="notification-dropdown-header">
                      <strong>Notifications</strong>

                      <div className="notification-header-actions">
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={markAllNotificationsAsRead}
                          >
                            Mark all as read
                          </button>
                        )}

                        <button
                          type="button"
                          className="notification-close"
                          onClick={() => {
                            setShowNotifications(false);
                            setNotificationPinned(false);
                            setHasNewNotification(false);
                          }}
                        >
                          ×
                        </button>
                      </div>
                    </div>

                    {notifications.length === 0 ? (
                      <p className="empty-notifications">
                        No notifications yet.
                      </p>
                    ) : (
                      <div className="notification-list">
                        {notifications.map((notification) => (
                          <div
                            key={notification.id}
                            className={`notification-item ${
                              notification.isRead ? "read" : "unread"
                            }`}
                            onClick={() =>
                              !notification.isRead &&
                              markNotificationAsRead(notification.id)
                            }
                          >
                            <strong>{notification.title}</strong>
                            <p>{notification.message}</p>
                            <small>
                              {new Date(
                                notification.createdAt,
                              ).toLocaleString()}
                            </small>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Profile */}
              <div className="user-account" ref={profileMenuRef}>
                <button
                  type="button"
                  className="profile-button"
                  onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                >
                  <span className="profile-avatar">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </span>

                  <span className="profile-info">
                    <strong>{currentUser.name}</strong>
                    <small>{currentUser.role}</small>
                  </span>

                  <span className="profile-arrow">
                    {profileMenuOpen ? "▲" : "▼"}
                  </span>
                </button>

                {profileMenuOpen && (
                  <div className="profile-dropdown">
                    <div className="profile-dropdown-info">
                      <strong>{currentUser.name}</strong>
                      <small>{currentUser.role} Account</small>
                    </div>

                    <button
                      type="button"
                      className="profile-logout-button"
                      onClick={handleLogout}
                    >
                      <span>↪</span>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {activePage === "Chat" && <Chat currentUser={currentUser} />}
        {activePage === "Notes" && (
          <section className="notes-page">
            <div className="dashboard-section-heading">
              <div>
                <h2>My Notes</h2>
                <p>Write down ideas, reminders, and important information.</p>
              </div>
            </div>

            <form
              className="notes-form"
              onSubmit={isEditingNote ? handleUpdateNote : handleCreateNote}
            >
              <div className="notes-form-group">
                <label htmlFor="note-title">Note Title</label>
                <input
                  id="note-title"
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Enter a title..."
                  maxLength={200}
                />
              </div>

              <div className="notes-form-group">
                <label htmlFor="note-content">Note Content</label>
                <textarea
                  id="note-content"
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Write your note here..."
                  rows={6}
                />
              </div>

              {noteMessage && <p className="notes-message">{noteMessage}</p>}

              <button type="submit" className="notes-create-button">
                {isEditingNote ? "Save Changes" : "+ Create Note"}
              </button>

              {isEditingNote && (
                <button
                  type="button"
                  className="note-cancel-button"
                  onClick={() => {
                    setNoteTitle("");
                    setNoteContent("");
                    setEditingNoteId(null);
                    setIsEditingNote(false);
                    setNoteMessage("");
                  }}
                >
                  Cancel
                </button>
              )}
            </form>
            <div className="notes-list-section">
              <h2>My Saved Notes</h2>

              <div className="notes-search-container">
                <input
                  type="text"
                  className="notes-search-input"
                  placeholder="Search notes by title or content..."
                  value={noteSearch}
                  onChange={(e) => setNoteSearch(e.target.value)}
                />
              </div>

              {filteredNotes.length === 0 ? (
                <p className="notes-empty-message">
                  You don't have any notes yet.
                </p>
              ) : (
                <div className="notes-grid">
                  {filteredNotes.map((note) => (
                    <div className="note-card" key={note.id}>
                      <h3>{note.title}</h3>
                      <p>{note.content}</p>

                      <small>
                        Created: {new Date(note.createdAt).toLocaleDateString()}
                      </small>
                      <button
                        className="note-edit-button"
                        onClick={() => handleEditNote(note)}
                      >
                        Edit
                      </button>

                      <button
                        className="note-delete-button"
                        onClick={() => handleDeleteNote(note.id)}
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="notes-list-section">
              <h2>Deleted Notes</h2>

              {deletedNotes.length === 0 ? (
                <p className="notes-empty-message">
                  You don't have any deleted notes.
                </p>
              ) : (
                <div className="notes-grid">
                  {deletedNotes.map((note) => (
                    <div className="note-card deleted-note-card" key={note.id}>
                      <h3>{note.title}</h3>
                      <p>{note.content}</p>

                      <small>
                        Deleted: {new Date(note.deletedAt).toLocaleDateString()}
                      </small>

                      <button
                        className="note-restore-button"
                        onClick={() => handleRestoreNote(note.id)}
                      >
                        Restore
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
        {activePage === "Bookmarks" && (
          <section className="bookmarks-page">
            <div className="dashboard-section-heading">
              <div>
                <h2>My Bookmarks</h2>
                <p className="bookmarks-count">
                  {bookmarks.length} saved item(s)
                </p>
                <p>Access your saved tasks and projects in one place.</p>
              </div>
            </div>

            <div className="bookmarks-list-section">
              {bookmarkMessage && (
                <p className="bookmarks-message">{bookmarkMessage}</p>
              )}

              {bookmarks.length === 0 ? (
                <p className="bookmarks-empty-message">
                  You haven't bookmarked anything yet.
                </p>
              ) : (
                <div className="bookmarks-grid">
                  {bookmarks.map((bookmark) => (
                    <div className="bookmark-card" key={bookmark.id}>
                      {bookmark.task ? (
                        <>
                          <span className="bookmark-type">📋 Task</span>
                          <h3>{bookmark.task.title}</h3>
                          <p>
                            {bookmark.task.description ||
                              "No description available."}
                          </p>
                          <small>
                            Status: {bookmark.task.status || "Not specified"}
                          </small>
                        </>
                      ) : bookmark.project ? (
                        <>
                          <span className="bookmark-type">📁 Project</span>
                          <h3>{bookmark.project.name}</h3>
                          <p>
                            {bookmark.project.description ||
                              "No description available."}
                          </p>
                        </>
                      ) : null}
                      <button
                        type="button"
                        className="delete-task-button"
                        onClick={async () => {
                          try {
                            await api.delete(`/bookmarks/${bookmark.id}`);
                            await fetchBookmarks();

                            setSuccessMessage("Bookmark removed successfully!");
                            setErrorMessage("");
                          } catch (error) {
                            console.error("Error removing bookmark:", error);

                            setErrorMessage(
                              error.response?.data?.message ||
                                "Could not remove bookmark.",
                            );
                            setSuccessMessage("");
                          }
                        }}
                      >
                        Remove Bookmark
                      </button>
                    </div>
                  ))}{" "}
                </div>
              )}
            </div>
          </section>
        )}
        {activePage === "Settings" && (
          <section className="settings-page">
            <div className="dashboard-section-heading">
              <div>
                <h2>Settings</h2>
                <p>Manage your account and personal preferences.</p>
              </div>
            </div>

            <div className="settings-card">
              <div
                className="settings-card-header"
                onClick={() =>
                  setExpandedSetting(
                    expandedSetting === "profile" ? "" : "profile",
                  )
                }
              >
                <div>
                  <h3>👤 My Profile</h3>
                  <p>Manage your personal account information.</p>
                </div>

                <span className="settings-arrow">
                  {expandedSetting === "profile" ? "▲" : "▼"}
                </span>
              </div>

              {expandedSetting === "profile" && (
                <form className="profile-form" onSubmit={handleUpdateProfile}>
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(event) => setProfileName(event.target.value)}
                    maxLength={100}
                    required
                  />

                  <label>Email Address</label>
                  <input
                    type="email"
                    value={profileEmail}
                    onChange={(event) => setProfileEmail(event.target.value)}
                    maxLength={150}
                    required
                  />

                  <div className="profile-readonly">
                    <span>Role</span>
                    <strong>{currentUser?.role || "Employee"}</strong>
                  </div>

                  <div className="profile-readonly">
                    <span>Professional Level</span>
                    <strong>
                      {currentUser?.professionalLevel || "Intern"}
                    </strong>
                  </div>

                  <button type="submit" disabled={isSavingProfile}>
                    {isSavingProfile ? "Saving..." : "Save Changes"}
                  </button>

                  {profileMessage && (
                    <p className="profile-message">{profileMessage}</p>
                  )}
                </form>
              )}
            </div>
            <div className="settings-card">
              <div
                className="settings-card-header"
                onClick={() =>
                  setExpandedSetting(
                    expandedSetting === "security" ? "" : "security",
                  )
                }
              >
                <div>
                  <h3>🔒 Password & Security</h3>
                  <p>Update your password and protect your account.</p>
                </div>

                <span className="settings-arrow">
                  {expandedSetting === "security" ? "▲" : "▼"}
                </span>
              </div>

              {expandedSetting === "security" && (
                <form className="profile-form" onSubmit={handleChangePassword}>
                  <label>Current Password</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    maxLength={72}
                    required
                  />

                  <label>New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    minLength={8}
                    maxLength={72}
                    required
                  />

                  <label>Confirm New Password</label>
                  <input
                    type="password"
                    value={confirmNewPassword}
                    onChange={(event) =>
                      setConfirmNewPassword(event.target.value)
                    }
                    minLength={8}
                    maxLength={72}
                    required
                  />

                  <button type="submit" disabled={isChangingPassword}>
                    {isChangingPassword ? "Changing..." : "Change Password"}
                  </button>

                  {passwordMessage && (
                    <p className="profile-message">{passwordMessage}</p>
                  )}
                </form>
              )}
            </div>
            <div className="settings-card">
              <div className="settings-card">
                <div
                  className="settings-card-header"
                  onClick={() =>
                    setExpandedSetting(
                      expandedSetting === "appearance" ? "" : "appearance",
                    )
                  }
                >
                  <div>
                    <h3>🎨 Appearance</h3>
                    <p>Customize how WorkSphere looks on your device.</p>
                  </div>

                  <span className="settings-arrow">
                    {expandedSetting === "appearance" ? "▲" : "▼"}
                  </span>
                </div>

                {expandedSetting === "appearance" && (
                  <div className="appearance-settings">
                    <p>Choose your preferred theme:</p>

                    <div className="theme-options">
                      <button
                        type="button"
                        className={
                          theme === "dark"
                            ? "theme-option active"
                            : "theme-option"
                        }
                        onClick={() => setTheme("dark")}
                      >
                        🌙 Dark Mode
                      </button>

                      <button
                        type="button"
                        className={
                          theme === "light"
                            ? "theme-option active"
                            : "theme-option"
                        }
                        onClick={() => setTheme("light")}
                      >
                        ☀️ Light Mode
                      </button>
                    </div>

                    <p className="theme-description">
                      Current theme:{" "}
                      <strong>{theme === "dark" ? "Dark" : "Light"}</strong>
                    </p>
                  </div>
                )}
              </div>
            </div>
            <div className="settings-card">
              <div
                className="settings-card-header"
                onClick={() =>
                  setExpandedSetting(
                    expandedSetting === "notifications" ? "" : "notifications",
                  )
                }
              >
                <div>
                  <h3>🔔 Notification Preferences</h3>
                  <p>Choose which notifications you want to receive.</p>
                </div>

                <span className="settings-arrow">
                  {expandedSetting === "notifications" ? "▲" : "▼"}
                </span>
              </div>

              {expandedSetting === "notifications" && (
                <div className="notification-preferences">
                  {[
                    { key: "taskAssignments", label: "Task Assignments" },
                    { key: "taskUpdates", label: "Task Updates" },
                    { key: "projectUpdates", label: "Project Updates" },
                    {
                      key: "commentsAndMessages",
                      label: "Comments and Messages",
                    },
                  ].map((item) => (
                    <label key={item.key}>
                      <input
                        type="checkbox"
                        checked={notificationPreferences[item.key]}
                        onChange={(event) =>
                          handleNotificationPreferenceChange(
                            item.key,
                            event.target.checked,
                          )
                        }
                        disabled={isSavingPreferences}
                      />
                      {item.label}
                    </label>
                  ))}

                  {preferencesMessage && (
                    <p className="profile-message">{preferencesMessage}</p>
                  )}

                  {isSavingPreferences && <p>Saving preferences...</p>}
                </div>
              )}
            </div>
          </section>
        )}
        {activePage === "Dashboard" && (
          <section className="dashboard-welcome">
            <div className="welcome-content">
              <span className="welcome-label">YOUR WORKSPACE</span>

              <h2>Welcome back, {currentUser.name}!</h2>

              <p>
                Here's an overview of your workspace. Track your tasks, monitor
                progress, and stay up to date.
              </p>
            </div>

            <div className="welcome-date">
              <span>YOUR ROLE</span>
              <strong>{currentUser.role}</strong>
              <small>
                {new Date().toLocaleDateString(undefined, {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </small>
            </div>
          </section>
        )}
        {activePage === "Dashboard" && (
          <section className="stats-grid">
            {stats.map((stat) => (
              <div
                className={`stat-card ${
                  stat.filter !== undefined ||
                  stat.reviewFilter !== undefined ||
                  stat.priorityFilter !== undefined ||
                  stat.overdue ||
                  ["Employees", "Projects", "Submissions"].includes(stat.title)
                    ? "clickable-stat"
                    : ""
                } ${
                  activeDashboardFilter === stat.filter ||
                  activeDashboardFilter === `review:${stat.reviewFilter}` ||
                  activeDashboardFilter === `priority:${stat.priorityFilter}` ||
                  (activeDashboardFilter === "Overdue" && stat.overdue) ||
                  activePage === stat.title
                    ? "active-stat"
                    : ""
                }`}
                key={`${stat.title}-${stat.filter || stat.reviewFilter || "info"}`}
                onClick={() => {
                  if (stat.filter !== undefined) {
                    setTaskStatusFilter(stat.filter);
                    setActiveDashboardFilter(stat.filter);
                    setTaskOverdueOnly(false);
                    setActivePage("Tasks");
                  } else if (stat.priorityFilter !== undefined) {
                    setTaskPriorityFilter(stat.priorityFilter);
                    setTaskStatusFilter("All");
                    setActiveDashboardFilter(`priority:${stat.priorityFilter}`);
                    setTaskOverdueOnly(false);
                    setActivePage("Tasks");
                  } else if (stat.overdue) {
                    setTaskView("list");
                    setTaskSearch("");
                    setTaskStatusFilter("All");
                    setTaskPriorityFilter("All");
                    setTaskSort("newest");
                    setTaskOverdueOnly(true);
                    setHighlightedTaskId(null);
                    setActiveDashboardFilter("Overdue");
                    setActivePage("Tasks");
                  } else if (stat.title === "Employees") {
                    setActivePage("Employees");
                  } else if (stat.title === "Projects") {
                    setActivePage("Projects");
                  } else if (stat.title === "Submissions") {
                    setActivePage("Submissions");
                  }
                }}
              >
                {" "}
                <p>{stat.title}</p>
                <h2>{stat.value}</h2>
              </div>
            ))}
          </section>
        )}
        {activePage === "Dashboard" && currentUser?.role === "Manager" && (
          <section className="dashboard-section">
            <div className="dashboard-section-heading">
              <div>
                <h2>Project Statistics</h2>
                <p>
                  Track task distribution and completion across your projects.
                </p>
              </div>
            </div>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Project</th>
                    <th>Total Tasks</th>
                    <th>Completed</th>
                    <th>In Progress</th>
                    <th>Pending</th>
                    <th>Progress</th>
                  </tr>
                </thead>

                <tbody>
                  {projectStatistics.map((project) => (
                    <tr key={project.projectId}>
                      <td>{project.projectName}</td>
                      <td>{project.totalTasks}</td>
                      <td>{project.completedTasks}</td>
                      <td>{project.inProgressTasks}</td>
                      <td>{project.pendingTasks}</td>
                      <td>
                        <div className="project-progress">
                          <div className="project-progress-track">
                            <div
                              className="project-progress-fill"
                              style={{
                                width: `${Math.min(100, Math.max(0, project.progress))}%`,
                              }}
                            />
                          </div>
                          <span>{project.progress}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        {activePage === "Dashboard" && currentUser?.role === "Manager" && (
          <section className="dashboard-section">
            <div className="dashboard-section-heading">
              <div>
                <h2>Employee Statistics</h2>
                <p>
                  Monitor employee workload and task completion performance.
                </p>
              </div>
            </div>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Total Tasks</th>
                    <th>Completed</th>
                    <th>In Progress</th>
                    <th>Pending</th>
                    <th>Overdue</th>
                    <th>Completion</th>
                  </tr>
                </thead>

                <tbody>
                  {employeeStatistics.map((employee) => (
                    <tr key={employee.employeeId}>
                      <td>{employee.employeeName}</td>
                      <td>{employee.totalTasks}</td>
                      <td>{employee.completedTasks}</td>
                      <td>{employee.inProgressTasks}</td>
                      <td>{employee.pendingTasks}</td>
                      <td>{employee.overdueTasks}</td>
                      <td>
                        <div className="project-progress">
                          <div className="project-progress-track">
                            <div
                              className="project-progress-fill"
                              style={{
                                width: `${Math.min(100, Math.max(0, employee.completionPercentage))}%`,
                              }}
                            />
                          </div>
                          <span>{employee.completionPercentage}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        {activePage === "Dashboard" && currentUser?.role === "Manager" && (
          <section className="dashboard-section overdue-section">
            <div className="overdue-section-header">
              <div className="dashboard-section-heading">
                <div>
                  <h2>Overdue Tasks</h2>
                  <p>
                    Review tasks that have passed their due date and remain
                    incomplete.
                  </p>
                </div>
              </div>

              <span className="overdue-count">
                {overdueTaskList.length} Overdue
              </span>
            </div>

            {overdueTaskList.length === 0 ? (
              <div className="dashboard-empty-state">
                <h3>All caught up!</h3>
                <p>There are currently no overdue tasks.</p>
              </div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Task</th>
                      <th>Employee</th>
                      <th>Project</th>
                      <th>Due Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {overdueTaskList.map((task) => (
                      <tr
                        key={task.id}
                        className="overdue-task-row"
                        onClick={() => handleOpenOverdueTask(task.id)}
                      >
                        <td>{task.title}</td>
                        <td>{task.assignedTo?.name || "Unknown"}</td>
                        <td>{task.project?.name || "Unknown"}</td>
                        <td>
                          <span className="overdue-date">
                            {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`task-status-badge ${task.status
                              .toLowerCase()
                              .replace(" ", "-")}`}
                          >
                            {task.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {activePage === "Tasks" &&
          taskView === "add" &&
          currentUser.role === "Manager" && (
            <section className="dashboard-section">
              <h2>Add New Task</h2>

              <form
                className="edit-task-form"
                onSubmit={async (event) => {
                  event.preventDefault();

                  const title = newTask.title.trim();
                  const employeeId = Number(newTask.employeeId);
                  const projectId = Number(newTask.projectId);

                  if (!title) {
                    setErrorMessage("Task title is required.");
                    setSuccessMessage("");
                    return;
                  }

                  if (title.length > 200) {
                    setErrorMessage("Task title cannot exceed 200 characters.");
                    setSuccessMessage("");
                    return;
                  }

                  if (
                    !newTask.employeeId ||
                    !Number.isInteger(employeeId) ||
                    !employees.some((employee) => employee.id === employeeId)
                  ) {
                    setErrorMessage("Please select a valid employee.");
                    setSuccessMessage("");
                    return;
                  }

                  if (
                    !newTask.projectId ||
                    !Number.isInteger(projectId) ||
                    !projects.some((project) => project.id === projectId)
                  ) {
                    setErrorMessage("Please select a valid project.");
                    setSuccessMessage("");
                    return;
                  }

                  if (!["Low", "Medium", "High"].includes(newTask.priority)) {
                    setErrorMessage("Please select a valid priority.");
                    setSuccessMessage("");
                    return;
                  }

                  try {
                    await api.post("/tasks", {
                      title,
                      projectId,
                      employeeId,
                      priority: newTask.priority,
                    });

                    await refreshDashboard();

                    setSuccessMessage("Task created successfully!");
                    setErrorMessage("");

                    setNewTask({
                      title: "",
                      projectId: "",
                      employeeId: "",
                      priority: "Medium",
                    });
                  } catch (error) {
                    console.error(error);

                    setErrorMessage(
                      error.response?.data?.message || "Could not create task.",
                    );

                    setSuccessMessage("");
                  }
                }}
              >
                <input
                  type="text"
                  placeholder="Task title"
                  value={newTask.title}
                  maxLength={200}
                  onChange={(event) =>
                    setNewTask({ ...newTask, title: event.target.value })
                  }
                  required
                />

                <select
                  value={newTask.employeeId}
                  onChange={(event) =>
                    setNewTask({ ...newTask, employeeId: event.target.value })
                  }
                  required
                >
                  <option value="">Select Employee</option>
                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.name}
                    </option>
                  ))}
                </select>

                <select
                  value={newTask.projectId}
                  onChange={(event) =>
                    setNewTask({ ...newTask, projectId: event.target.value })
                  }
                  required
                >
                  <option value="">Select Project</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>

                <select
                  value={newTask.priority}
                  onChange={(event) =>
                    setNewTask({ ...newTask, priority: event.target.value })
                  }
                >
                  <option value="Low">Low Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="High">High Priority</option>
                </select>

                <button type="submit">Create Task</button>
              </form>
            </section>
          )}
        {activePage === "Submit Code" && currentUser.role === "Employee" && (
          <section className="dashboard-section submission-section">
            <h2>Submit JavaScript Code</h2>

            <form
              className="submission-form"
              onSubmit={async (event) => {
                event.preventDefault();

                try {
                  new Function(newSubmission.code);

                  await api.post("/submissions", {
                    taskId: Number(newSubmission.taskId),
                    code: newSubmission.code,
                  });

                  setSuccessMessage("JavaScript code submitted successfully!");
                  setErrorMessage("");
                } catch (error) {
                  console.error(error);

                  setErrorMessage(
                    error.response?.data?.message ||
                      "Invalid JavaScript code or submission failed.",
                  );

                  setSuccessMessage("");
                }
              }}
            >
              <select
                value={newSubmission.taskId}
                onChange={(event) =>
                  setNewSubmission({
                    ...newSubmission,
                    taskId: event.target.value,
                  })
                }
                required
              >
                <option value="">Select Task</option>

                {tasks.map((task) => (
                  <option key={task.id} value={task.id}>
                    {task.title}
                  </option>
                ))}
              </select>

              <textarea
                placeholder="Write your JavaScript code here..."
                value={newSubmission.code}
                onChange={(event) =>
                  setNewSubmission({
                    ...newSubmission,
                    code: event.target.value,
                  })
                }
                required
                rows={8}
              />

              <button type="submit">Submit Code</button>
            </form>
          </section>
        )}
        {/* Submitted Code */}
        {activePage === "Submissions" && currentUser.role === "Manager" && (
          <section className="dashboard-section">
            <h2>Submitted Code</h2>

            <div className="submission-filters">
              <input
                type="text"
                placeholder="Search by task or employee..."
                value={submissionSearch}
                onChange={(event) => setSubmissionSearch(event.target.value)}
              />

              <select
                value={submissionFilter}
                onChange={(event) => setSubmissionFilter(event.target.value)}
              >
                <option value="All">All Submissions</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Needs Changes">Needs Changes</option>
              </select>
              <button
                type="button"
                className="clear-filters-button"
                onClick={() => {
                  setSubmissionSearch("");
                  setSubmissionFilter("All");
                }}
              >
                Clear Filters
              </button>
            </div>

            {filteredSubmissions.length === 0 ? (
              <p>No matching submissions found.</p>
            ) : (
              <div className="task-list">
                {filteredSubmissions.map((submission) => (
                  <div className="task-card" key={submission.id}>
                    <div>
                      <h3>{submission.task?.title || "Unknown Task"}</h3>
                      {(() => {
                        const relatedReview = reviews.find(
                          (review) => review.submission?.id === submission.id,
                        );

                        const status = relatedReview?.reviewStatus || "Pending";

                        return (
                          <span
                            className={`submission-status-badge ${status
                              .toLowerCase()
                              .replace(" ", "-")}`}
                          >
                            {status}
                          </span>
                        );
                      })()}

                      <p>Employee: {submission.employee?.name || "Unknown"}</p>
                      <button
                        type="button"
                        className="view-review-button"
                        onClick={() => {
                          const relatedReview = reviews.find(
                            (review) => review.submission?.id === submission.id,
                          );

                          if (relatedReview) {
                            document
                              .getElementById(`review-${relatedReview.id}`)
                              ?.scrollIntoView({
                                behavior: "smooth",
                                block: "center",
                              });
                          } else {
                            setErrorMessage(
                              "This submission has not been reviewed yet.",
                            );
                            setSuccessMessage("");
                          }
                        }}
                      >
                        View Review
                      </button>
                      <button
                        type="button"
                        className="delete-task-button"
                        onClick={() => {
                          setDeleteConfirmation({
                            message: `Are you sure you want to delete submission #${submission.id}?`,
                            onConfirm: async () => {
                              try {
                                await api.delete(
                                  `/submissions/${submission.id}`,
                                );

                                await refreshSubmissions();

                                setSuccessMessage(
                                  "Submission deleted successfully!",
                                );
                                setErrorMessage("");
                              } catch (error) {
                                setErrorMessage(
                                  error.response?.data?.message ||
                                    "Could not delete submission.",
                                );
                                setSuccessMessage("");
                              }
                            },
                          });
                        }}
                      >
                        Delete
                      </button>

                      <p>Submission ID: {submission.id}</p>

                      <p>
                        Submitted:{" "}
                        {new Date(submission.submittedAt).toLocaleString()}
                      </p>
                      <p>
                        Last Updated:{" "}
                        {submission.updatedAt
                          ? new Date(submission.updatedAt).toLocaleString()
                          : "Not available"}
                      </p>
                      <p>
                        Last Edited By:{" "}
                        {employees.find(
                          (employee) => employee.id === submission.updatedById,
                        )?.name || "Not available"}
                      </p>

                      <pre
                        style={{
                          background: "#151f32",
                          padding: "15px",
                          borderRadius: "8px",
                          marginTop: "12px",
                          overflowX: "auto",
                          color: "#93c5fd",
                        }}
                      >
                        {submission.code}
                      </pre>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
        {/* Review Submitted Code */}
        {activePage === "Code Reviews" &&
          reviewView === "submit" &&
          currentUser.role === "Manager" && (
            <section className="dashboard-section">
              <h2>Review Submitted Code</h2>

              <form
                className="submission-form"
                onSubmit={async (e) => {
                  e.preventDefault();

                  try {
                    await api.post("/reviews", {
                      submissionId: Number(newReview.submissionId),
                      feedback: newReview.feedback,
                    });

                    const response = await api.get("/reviews");
                    setReviews(response.data);

                    setNewReview({
                      submissionId: "",
                      feedback: "",
                    });

                    setSuccessMessage("Code review submitted successfully!");
                    setErrorMessage("");
                  } catch (error) {
                    console.error(error);

                    setErrorMessage(
                      error.response?.data?.message ||
                        "Could not submit review.",
                    );

                    setSuccessMessage("");
                  }
                }}
              >
                <select
                  value={newReview.submissionId}
                  onChange={(e) =>
                    setNewReview({
                      ...newReview,
                      submissionId: e.target.value,
                    })
                  }
                  required
                >
                  <option value="">Select Submission</option>

                  {submissions.map((submission) => (
                    <option key={submission.id} value={submission.id}>
                      Submission #{submission.id} -{" "}
                      {submission.task?.title || "Unknown Task"}
                    </option>
                  ))}
                </select>

                <textarea
                  placeholder="Write your review feedback..."
                  rows="5"
                  value={newReview.feedback}
                  onChange={(e) =>
                    setNewReview({
                      ...newReview,
                      feedback: e.target.value,
                    })
                  }
                  required
                />

                <button type="submit">Submit Review</button>
              </form>
            </section>
          )}
        {/* Code Reviews */}
        {activePage === "Code Reviews" &&
          reviewView === "list" &&
          currentUser.role === "Manager" && (
            <section className="dashboard-section">
              <h2>Code Reviews</h2>
              <select
                className="review-status-filter"
                value={reviewStatusFilter}
                onChange={(event) => setReviewStatusFilter(event.target.value)}
              >
                <option value="All">All Reviews</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Needs Changes">Needs Changes</option>
              </select>

              {filteredReviews.length === 0 ? (
                <p>No matching reviews found.</p>
              ) : (
                <div className="task-list">
                  {filteredReviews.map((review) => (
                    <div
                      className="task-card"
                      key={review.id}
                      id={`review-${review.id}`}
                    >
                      {" "}
                      <div>
                        <h3>Review #{review.id}</h3>

                        <p>Submission: #{review.submission?.id}</p>

                        <p>Reviewer: {review.reviewer?.name || "Unknown"}</p>

                        <p>Feedback: {review.feedback}</p>
                        <p>
                          Reviewed:{" "}
                          {review.reviewedAt
                            ? new Date(review.reviewedAt).toLocaleString()
                            : "Not reviewed yet"}
                        </p>
                        <span
                          className={`submission-status-badge ${review.reviewStatus
                            .toLowerCase()
                            .replace(" ", "-")}`}
                        >
                          {review.reviewStatus}
                        </span>

                        <select
                          className={`review-status-select ${review.reviewStatus
                            .toLowerCase()
                            .replace(" ", "-")}`}
                          value={review.reviewStatus}
                          onChange={async (e) => {
                            const newStatus = e.target.value;

                            try {
                              await api.patch(`/reviews/${review.id}`, {
                                reviewStatus: newStatus,
                              });

                              const response = await api.get("/reviews");
                              setReviews(response.data);

                              setSuccessMessage(
                                "Review status updated successfully!",
                              );
                              setErrorMessage("");
                            } catch (error) {
                              console.error(error);

                              setErrorMessage(
                                error.response?.data?.message ||
                                  "Could not update review status.",
                              );

                              setSuccessMessage("");
                            }
                          }}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Approved">Approved</option>
                          <option value="Needs Changes">Needs Changes</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        {/* Project Management */}
        {activePage === "Projects" &&
          projectView === "add" &&
          currentUser.role === "Manager" && (
            <section className="dashboard-section">
              <h2>Project Management</h2>

              <form
                className="employee-form"
                onSubmit={async (event) => {
                  event.preventDefault();

                  const projectName = newProjectName.trim();

                  if (!projectName) {
                    setErrorMessage("Project name is required.");
                    setSuccessMessage("");
                    return;
                  }

                  if (projectName.length > 100) {
                    setErrorMessage(
                      "Project name cannot exceed 100 characters.",
                    );
                    setSuccessMessage("");
                    return;
                  }

                  try {
                    await api.post("/projects", {
                      name: projectName,
                    });

                    const response = await api.get("/projects");
                    setProjects(response.data);
                    setNewProjectName("");

                    setSuccessMessage("Project added successfully!");
                    setErrorMessage("");
                  } catch (error) {
                    console.error(error);

                    setErrorMessage(
                      error.response?.data?.message || "Could not add project.",
                    );

                    setSuccessMessage("");
                  }
                }}
              >
                <input
                  type="text"
                  placeholder="Enter project name"
                  value={newProjectName}
                  onChange={(event) => setNewProjectName(event.target.value)}
                  maxLength={100}
                  required
                />

                <button type="submit">Add Project</button>
              </form>
            </section>
          )}

        {activePage === "Projects" &&
          projectView === "list" &&
          currentUser.role === "Manager" && (
            <div className="employee-list">
              {projects.map((project) => (
                <div className="employee-card" key={project.id}>
                  <span>{project.name}</span>
                  <button
                    type="button"
                    className="bookmark-action-button"
                    onClick={() => handleBookmarkProject(project.id)}
                  >
                    🔖 Bookmark
                  </button>

                  <button
                    className="delete-task-button"
                    onClick={() => {
                      setDeleteConfirmation({
                        message: `Are you sure you want to delete "${project.name}"?`,
                        onConfirm: async () => {
                          try {
                            await api.delete(`/projects/${project.id}`);

                            setSuccessMessage("Project deleted successfully!");
                            setErrorMessage("");

                            setProjects((previous) =>
                              previous.filter((item) => item.id !== project.id),
                            );
                          } catch (error) {
                            console.error(error);

                            setErrorMessage(
                              error.response?.data?.message ||
                                "Could not delete project.",
                            );

                            setSuccessMessage("");
                          }
                        },
                      });
                    }}
                  >
                    Delete
                  </button>
                
                </div>
              ))}
            </div>
          )}

        {activePage === "Tasks" && taskView === "list" && (
          <section className="dashboard-section task-list-section">
            <h2>Task List</h2>

            <div className="task-filters">
              <select
                value={taskSort}
                onChange={(event) => setTaskSort(event.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="priority-high">Highest Priority</option>
                <option value="priority-low">Lowest Priority</option>
              </select>
              <select
                value={taskPriorityFilter}
                onChange={(event) => setTaskPriorityFilter(event.target.value)}
              >
                <option value="All">All Priorities</option>
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>
              <button
                type="button"
                className="clear-filters-button"
                onClick={() => {
                  setTaskSort("newest");
                  setTaskSearch("");
                  setTaskStatusFilter("All");
                  setTaskPriorityFilter("All");
                  setActiveDashboardFilter(null);
                  setTaskOverdueOnly(false);
                }}
              >
                Clear Filters
              </button>
              <input
                type="text"
                placeholder="Search by task, employee, or project..."
                value={taskSearch}
                onChange={(event) => setTaskSearch(event.target.value)}
              />

              <select
                value={taskStatusFilter}
                onChange={(event) => setTaskStatusFilter(event.target.value)}
              >
                <option value="All">All Tasks</option>
                <option value="To Do">To Do</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
            {currentUser.role === "Manager" && editingTaskId && (
              <div className="modal-overlay">
                <div className="edit-task-modal">
                  <form
                    onSubmit={async (event) => {
                      event.preventDefault();

                      const title = editingTaskData.title.trim();
                      const employeeId = Number(editingTaskData.employeeId);
                      const projectId = Number(editingTaskData.projectId);

                      if (!title) {
                        setErrorMessage("Task title is required.");
                        setSuccessMessage("");
                        return;
                      }

                      if (title.length > 200) {
                        setErrorMessage(
                          "Task title cannot exceed 200 characters.",
                        );
                        setSuccessMessage("");
                        return;
                      }

                      if (
                        !editingTaskData.employeeId ||
                        !Number.isInteger(employeeId)
                      ) {
                        setErrorMessage("Please select a valid employee.");
                        setSuccessMessage("");
                        return;
                      }

                      if (
                        !editingTaskData.projectId ||
                        !Number.isInteger(projectId)
                      ) {
                        setErrorMessage("Please select a valid project.");
                        setSuccessMessage("");
                        return;
                      }

                      try {
                        await api.patch(`/tasks/${editingTaskId}`, {
                          title,
                          employeeId,
                          projectId,
                          priority: editingTaskData.priority,
                        });

                        await refreshDashboard();

                        setEditingTaskId(null);

                        setSuccessMessage("Task updated successfully!");
                        setErrorMessage("");
                      } catch (error) {
                        console.error(error);

                        setErrorMessage(
                          error.response?.data?.message ||
                            "Could not update task.",
                        );
                        setSuccessMessage("");
                      }
                    }}
                  >
                    <h3>Edit Task</h3>

                    <input
                      type="text"
                      placeholder="Task title"
                      value={editingTaskData.title}
                      maxLength={200}
                      onChange={(event) =>
                        setEditingTaskData({
                          ...editingTaskData,
                          title: event.target.value,
                        })
                      }
                      required
                    />
                    <select
                      value={editingTaskData.employeeId}
                      onChange={(event) =>
                        setEditingTaskData({
                          ...editingTaskData,
                          employeeId: event.target.value,
                        })
                      }
                      required
                    >
                      <option value="">Select Employee</option>
                      {employees.map((employee) => (
                        <option key={employee.id} value={employee.id}>
                          {employee.name}
                        </option>
                      ))}
                    </select>

                    <select
                      value={editingTaskData.projectId}
                      onChange={(event) =>
                        setEditingTaskData({
                          ...editingTaskData,
                          projectId: event.target.value,
                        })
                      }
                      required
                    >
                      <option value="">Select Project</option>
                      {projects.map((project) => (
                        <option key={project.id} value={project.id}>
                          {project.name}
                        </option>
                      ))}
                    </select>

                    <select
                      value={editingTaskData.priority}
                      onChange={(event) =>
                        setEditingTaskData({
                          ...editingTaskData,
                          priority: event.target.value,
                        })
                      }
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>

                    <button type="submit">Save Changes</button>

                    <button
                      type="button"
                      onClick={() => setEditingTaskId(null)}
                    >
                      Cancel
                    </button>
                  </form>
                </div>
              </div>
            )}
            {filteredTasks.length === 0 ? (
              <p>No matching tasks found.</p>
            ) : (
              <div className="task-list">
                {sortedTasks.map((task) => (
                  <div
                    className={`task-card ${
                      highlightedTaskId === task.id ? "highlighted-task" : ""
                    }`}
                    key={task.id}
                    id={`task-${task.id}`}
                  >
                    <div>
                      <h3>{task.title}</h3>
                      <span
                        className={`task-status-badge ${task.status
                          .toLowerCase()
                          .replace(" ", "-")}`}
                      >
                        {task.status}
                      </span>
                      <p>Employee: {task.assignedTo?.name || "Unknown"}</p>
                      <p>Project: {task.project?.name || "Unknown"}</p>
                    </div>

                    <div className="task-details">
                      <button
                        type="button"
                        className="bookmark-action-button"
                        onClick={() => handleBookmarkTask(task.id)}
                      >
                        🔖 Bookmark
                      </button>
                      <button
                        type="button"
                        className="checklist-toggle-button"
                        onClick={() => toggleTaskChecklist(task.id)}
                      >
                        ☑ Checklist
                        {expandedChecklists[task.id] ? " ▲" : " ▼"}
                      </button>
                      {currentUser.role === "Manager" && (
                        <button
                          className="edit-task-button"
                          onClick={() => {
                            setEditingTaskId(task.id);

                            setEditingTaskData({
                              title: task.title,
                              employeeId: task.assignedTo?.id || "",
                              projectId: task.project?.id || "",
                              priority: task.priority || "Medium",
                            });
                          }}
                        >
                          Edit
                        </button>
                      )}

                      {currentUser.role === "Manager" && (
                        <button
                          className="delete-task-button"
                          onClick={() => {
                            setDeleteConfirmation({
                              message: `Are you sure you want to delete "${task.title}"?`,
                              onConfirm: async () => {
                                try {
                                  await api.delete(`/tasks/${task.id}`);

                                  setSuccessMessage(
                                    "Task deleted successfully!",
                                  );
                                  setErrorMessage("");

                                  await refreshDashboard();
                                } catch (error) {
                                  console.error(error);

                                  setErrorMessage(
                                    error.response?.data?.message ||
                                      "Could not delete task.",
                                  );

                                  setSuccessMessage("");
                                }
                              },
                            });
                          }}
                        >
                          Delete
                        </button>
                      )}

                      <span
                        className={`priority ${task.priority?.toLowerCase()}`}
                      >
                        {task.priority}
                      </span>

                      <select
                        className={`task-status-select ${task.status
                          .toLowerCase()
                          .replace(" ", "-")}`}
                        value={task.status}
                        onChange={async (event) => {
                          const newStatus = event.target.value;

                          try {
                            if (currentUser.role === "Manager") {
                              await api.patch(`/tasks/${task.id}`, {
                                status: newStatus,
                              });
                            } else {
                              await api.patch(`/tasks/${task.id}/status`, {
                                status: newStatus,
                              });
                            }

                            if (currentUser.role === "Manager") {
                              await refreshDashboard();
                            } else {
                              setTasks((previousTasks) =>
                                previousTasks.map((item) =>
                                  item.id === task.id
                                    ? { ...item, status: newStatus }
                                    : item,
                                ),
                              );
                            }

                            setSuccessMessage(
                              "Task status updated successfully!",
                            );
                            setErrorMessage("");
                          } catch (error) {
                            console.error(error);

                            setErrorMessage(
                              error.response?.data?.message ||
                                "Could not update task status.",
                            );

                            setSuccessMessage("");
                          }
                        }}
                      >
                        <option value="To Do">To Do</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>

                    {expandedChecklists[task.id] && (
                      <div className="task-checklist">
                        <h4>Task Checklist</h4>

                        <div className="checklist-progress">
                          {taskChecklists[task.id]?.filter(
                            (item) => item.isCompleted,
                          ).length || 0}
                          {" / "}
                          {taskChecklists[task.id]?.length || 0} completed
                        </div>

                        <form
                          className="checklist-add-form"
                          onSubmit={(event) => {
                            event.preventDefault();
                            handleAddChecklist(task.id);
                          }}
                        >
                          <input
                            type="text"
                            placeholder="Add a checklist item..."
                            maxLength={200}
                            value={checklistInputs[task.id] || ""}
                            onChange={(event) =>
                              setChecklistInputs((previous) => ({
                                ...previous,
                                [task.id]: event.target.value,
                              }))
                            }
                          />

                          <button type="submit">Add</button>
                        </form>

                        <div className="checklist-items">
                          {(taskChecklists[task.id] || []).map((item) => (
                            <div className="checklist-item" key={item.id}>
                              <label>
                                <input
                                  type="checkbox"
                                  checked={item.isCompleted}
                                  onChange={() =>
                                    handleToggleChecklistItem(item)
                                  }
                                />

                                <span
                                  className={
                                    item.isCompleted ? "completed" : ""
                                  }
                                >
                                  {item.title}
                                </span>
                              </label>

                              <div className="checklist-item-actions">
                                <button
                                  type="button"
                                  onClick={() => handleEditChecklist(item)}
                                >
                                  Edit
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleDeleteChecklist(item)}
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Employee Management */}
        {activePage === "Employees" &&
          employeeView === "add" &&
          currentUser.role === "Manager" && (
            <section className="dashboard-section">
              <h2>Add New Employee</h2>

              <form
                className="employee-form"
                onSubmit={async (event) => {
                  event.preventDefault();

                  try {
                    await api.post("/employees", {
                      name: newEmployeeName.trim(),
                      professionalLevel: newEmployeeLevel,
                    });

                    const response = await api.get("/employees");
                    setEmployees(response.data);

                    setNewEmployeeName("");
                    setNewEmployeeLevel("Intern");

                    setSuccessMessage("Employee added successfully!");
                    setErrorMessage("");
                  } catch (error) {
                    console.error(error);

                    setErrorMessage(
                      error.response?.data?.message ||
                        "Could not add employee.",
                    );

                    setSuccessMessage("");
                  }
                }}
              >
                <input
                  type="text"
                  placeholder="Enter employee name"
                  value={newEmployeeName}
                  onChange={(event) => setNewEmployeeName(event.target.value)}
                  maxLength={100}
                  required
                />

                <select
                  value={newEmployeeLevel}
                  onChange={(event) => setNewEmployeeLevel(event.target.value)}
                >
                  <option value="Intern">Intern</option>
                  <option value="Junior">Junior</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Senior">Senior</option>
                  <option value="Expert">Expert</option>
                </select>

                <button type="submit">Add Employee</button>
              </form>
            </section>
          )}

        {/* Assign Employee Login Credentials */}
        {activePage === "Employees" &&
          employeeView === "credentials" &&
          currentUser.role === "Manager" && (
            <div className="credentials-section">
              <h3>Assign Login Credentials</h3>

              <form
                className="employee-form"
                onSubmit={async (event) => {
                  event.preventDefault();

                  const email = credentialsEmail.trim();
                  const password = credentialsPassword;

                  if (!email) {
                    setErrorMessage("Email is required.");
                    setSuccessMessage("");
                    return;
                  }

                  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                    setErrorMessage("Please enter a valid email address.");
                    setSuccessMessage("");
                    return;
                  }

                  if (password.length < 8) {
                    setErrorMessage(
                      "Password must contain at least 8 characters.",
                    );
                    setSuccessMessage("");
                    return;
                  }

                  if (password.length > 72) {
                    setErrorMessage("Password cannot exceed 72 characters.");
                    setSuccessMessage("");
                    return;
                  }

                  try {
                    await api.post(
                      `/employees/${credentialsEmployeeId}/credentials`,
                      {
                        email,
                        password,
                      },
                    );

                    const response = await api.get("/employees");
                    setEmployees(response.data);

                    setCredentialsEmployeeId("");
                    setCredentialsEmail("");
                    setCredentialsPassword("");

                    setSuccessMessage(
                      "Employee login credentials saved successfully!",
                    );
                    setErrorMessage("");
                  } catch (error) {
                    console.error(error);

                    setErrorMessage(
                      error.response?.data?.message ||
                        "Could not save employee credentials.",
                    );

                    setSuccessMessage("");
                  }
                }}
              >
                <select
                  value={credentialsEmployeeId}
                  onChange={(event) =>
                    setCredentialsEmployeeId(event.target.value)
                  }
                  required
                >
                  <option value="">Select Employee</option>

                  {employees
                    .filter((employee) => employee.role === "Employee")
                    .map((employee) => (
                      <option key={employee.id} value={employee.id}>
                        {employee.name}
                      </option>
                    ))}
                </select>

                <input
                  type="email"
                  placeholder="Enter employee email"
                  value={credentialsEmail}
                  onChange={(event) => setCredentialsEmail(event.target.value)}
                  maxLength={150}
                  required
                />

                <input
                  type="password"
                  placeholder="Create employee password (8–72 characters)"
                  value={credentialsPassword}
                  onChange={(event) =>
                    setCredentialsPassword(event.target.value)
                  }
                  minLength={8}
                  maxLength={72}
                  required
                />
                <button type="submit">Save Login Credentials</button>
              </form>
            </div>
          )}

        {activePage === "Employees" &&
          employeeView === "list" &&
          currentUser.role === "Manager" && (
            <>
              <div className="employee-list">
                {employees.map((employee) => (
                  <div className="employee-card" key={employee.id}>
                    <div className="employee-info">
                      <span className="employee-name">{employee.name}</span>

                      <span>
                        Level: {employee.professionalLevel || "Intern"}
                      </span>

                      <span>
                        {employee.isMentor ? "Mentor" : "Not a Mentor"}
                      </span>

                      <span
                        className={`account-status ${
                          employee.email ? "account-active" : "account-inactive"
                        }`}
                      >
                        {employee.email ? "Active" : "Not Set Up"}
                      </span>
                    </div>

                    <div className="employee-actions">
                      <button onClick={() => handlePromoteEmployee(employee)}>
                        Change Level
                      </button>
                      <button
                        onClick={() => {
                          setEditingEmployee(employee);
                          setEditedEmployeeName(employee.name);
                          setErrorMessage("");
                          setSuccessMessage("");
                        }}
                      >
                        Edit
                      </button>

                      <button onClick={() => handleMentorChange(employee)}>
                        {employee.isMentor ? "Remove Mentor" : "Assign Mentor"}
                      </button>

                      <button
                        onClick={() => handleViewEmployeeHistory(employee)}
                      >
                        View History
                      </button>

                      <button
                        className="delete-task-button"
                        onClick={() => {
                          setDeleteConfirmation({
                            message: `Are you sure you want to delete "${employee.name}"?`,
                            onConfirm: async () => {
                              try {
                                await api.delete(`/employees/${employee.id}`);

                                setSuccessMessage(
                                  "Employee deleted successfully!",
                                );
                                setErrorMessage("");

                                setEmployees((previous) =>
                                  previous.filter(
                                    (item) => item.id !== employee.id,
                                  ),
                                );
                              } catch (error) {
                                console.error(error);

                                setErrorMessage(
                                  error.response?.data?.message ||
                                    "Could not delete employee.",
                                );

                                setSuccessMessage("");
                              }
                            },
                          });
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {selectedEmployeeHistory && (
                <div className="modal-overlay">
                  <div className="level-modal history-modal">
                    <h2>Career History</h2>
                    <p>
                      Employee: <strong>{selectedEmployeeHistory.name}</strong>
                    </p>

                    <div className="history-list">
                      {employeeHistory.length === 0 ? (
                        <p>No career history found.</p>
                      ) : (
                        employeeHistory.map((record) => (
                          <div key={record.id} className="employee-card">
                            <p>
                              <strong>Action:</strong> {record.action}
                            </p>

                            <p>
                              <strong>Previous:</strong>{" "}
                              {record.previousValue || "-"}
                            </p>

                            <p>
                              <strong>New:</strong> {record.newValue || "-"}
                            </p>

                            <p>
                              <strong>Reason:</strong>{" "}
                              {record.reason || "Not provided"}
                            </p>

                            <p>
                              <strong>Manager:</strong>{" "}
                              {record.performedBy?.name || "Unknown"}
                            </p>

                            <p>
                              <strong>Date:</strong>{" "}
                              {record.createdAt
                                ? new Date(record.createdAt).toLocaleString()
                                : "-"}
                            </p>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="modal-actions">
                      <button
                        onClick={() => {
                          setSelectedEmployeeHistory(null);
                          setEmployeeHistory([]);
                        }}
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        {editingEmployee && (
          <div className="modal-overlay">
            <div className="level-modal">
              <h2>Edit Employee</h2>

              <p>
                Employee: <strong>{editingEmployee.name}</strong>
              </p>

              <form onSubmit={handleSaveEmployeeEdit}>
                <label>Employee Name</label>

                <input
                  type="text"
                  value={editedEmployeeName}
                  onChange={(event) =>
                    setEditedEmployeeName(event.target.value)
                  }
                  maxLength={100}
                  required
                />

                <div className="modal-actions">
                  <button type="submit">Save Changes</button>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingEmployee(null);
                      setEditedEmployeeName("");
                      setErrorMessage("");
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showLevelModal && (
          <div className="modal-overlay">
            <div className="level-modal">
              <h2>Change Professional Level</h2>

              <p>
                Employee: <strong>{selectedEmployee?.name}</strong>
              </p>

              <form onSubmit={handleSaveLevelChange}>
                <label>Professional Level</label>

                <select
                  value={selectedProfessionalLevel}
                  onChange={(event) =>
                    setSelectedProfessionalLevel(event.target.value)
                  }
                  required
                >
                  <option value="Intern">Intern</option>
                  <option value="Junior">Junior</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Senior">Senior</option>
                  <option value="Expert">Expert</option>
                </select>

                <label>Reason for change</label>

                <textarea
                  value={levelChangeReason}
                  onChange={(event) => setLevelChangeReason(event.target.value)}
                  placeholder="Enter the reason for this change..."
                  rows="3"
                />

                <div className="modal-actions">
                  <button
                    type="button"
                    onClick={() => setShowLevelModal(false)}
                  >
                    Cancel
                  </button>

                  <button type="submit">Save Changes</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showMentorModal && selectedMentorEmployee && (
          <div className="modal-overlay">
            <div className="level-modal">
              <h2>
                {selectedMentorEmployee.isMentor
                  ? "Remove Mentor Status"
                  : "Assign Mentor Status"}
              </h2>

              <p>
                Employee: <strong>{selectedMentorEmployee.name}</strong>
              </p>

              <p>
                Current status:{" "}
                <strong>
                  {selectedMentorEmployee.isMentor ? "Mentor" : "Not a Mentor"}
                </strong>
              </p>

              <p>
                {selectedMentorEmployee.isMentor
                  ? "Are you sure you want to remove this employee's Mentor status?"
                  : "Are you sure you want to assign Mentor status to this employee?"}
              </p>

              <form onSubmit={handleSaveMentorChange}>
                <label>Reason for change</label>

                <textarea
                  value={mentorChangeReason}
                  onChange={(event) =>
                    setMentorChangeReason(event.target.value)
                  }
                  placeholder="Enter the reason for this change..."
                  rows="3"
                />

                <div className="modal-actions">
                  <button
                    type="button"
                    onClick={() => {
                      setShowMentorModal(false);
                      setSelectedMentorEmployee(null);
                    }}
                  >
                    Cancel
                  </button>

                  <button type="submit">
                    {selectedMentorEmployee.isMentor
                      ? "Remove Mentor"
                      : "Assign Mentor"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {deleteConfirmation && (
          <div className="modal-overlay">
            <div className="level-modal delete-confirmation-modal">
              <div className="delete-warning-icon">!</div>

              <h2>Confirm Deletion</h2>

              <p>{deleteConfirmation.message}</p>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setDeleteConfirmation(null)}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="delete-task-button"
                  onClick={async () => {
                    const action = deleteConfirmation.onConfirm;

                    setDeleteConfirmation(null);

                    await action();
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
