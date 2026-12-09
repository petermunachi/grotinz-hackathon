// import { useAppDispatch } from "redux/store";

// import useGetBetListReducer from "./useGetBetListReducer";

const useReduxHelper = () => {
  // const dispatch = useAppDispatch();
  // const {actions}= useGetBetListReducer();

  const resetReduxStatePageNumber = () => {
    // dispatch( actions.setPageRefresh(null));
  };

  return { resetReduxStatePageNumber };
};

export default useReduxHelper;
