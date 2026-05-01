import { useCallback, useEffect, useReducer } from "react";
import { api } from "../services/api";

const initialState = { courses: [], loading: true, error: "" };

function reducer(state, action) {
  switch (action.type) {
    case "loading":
      return { ...state, loading: true, error: "" };
    case "loaded":
      return { courses: action.payload, loading: false, error: "" };
    case "error":
      return { ...state, loading: false, error: action.payload };
    case "add":
      return { ...state, courses: [action.payload, ...state.courses] };
    case "update":
      return {
        ...state,
        courses: state.courses.map((course) =>
          course.id === action.payload.id ? action.payload : course
        ),
      };
    case "delete":
      return {
        ...state,
        courses: state.courses.filter((course) => course.id !== action.payload),
      };
    default:
      return state;
  }
}

export function useCourses() {
  const [state, dispatch] = useReducer(reducer, initialState);

  const loadCourses = useCallback(async () => {
    dispatch({ type: "loading" });
    try {
      dispatch({ type: "loaded", payload: await api.get("/courses") });
    } catch (err) {
      dispatch({ type: "error", payload: err.message });
    }
  }, []);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const createCourse = useCallback(async (payload) => {
    const created = await api.post("/courses", payload);
    dispatch({ type: "add", payload: created });
    return created;
  }, []);

  const updateCourse = useCallback(async (id, payload) => {
    const updated = await api.patch(`/courses/${id}`, payload);
    dispatch({ type: "update", payload: updated });
    return updated;
  }, []);

  const deleteCourse = useCallback(async (id) => {
    await api.delete(`/courses/${id}`);
    dispatch({ type: "delete", payload: id });
  }, []);

  return { ...state, loadCourses, createCourse, updateCourse, deleteCourse };
}
