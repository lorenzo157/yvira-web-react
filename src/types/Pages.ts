export enum Pages {
  TreeLayout = "/trees/:idProject/:idUnitWork?",
  CityLayout = "/city/:idProject",
  ListUsers = "/listusers",
  NeighborhoodLayout = "/neighborhood/:idProject",
  Login = "/login",
  Register = "/register",
  EditUser = "/edituser/:idUser",
  PasswordReset = "/passwordreset",
  Home = "/home",
  FormProject = "/formproject",
  EditProject = "/editproject/:idProject",
  AssignUsers = "/assignusers/:idProject",
  ManageUnitWorks = "/unitworks/:idProject",
  UnitWorkDetails = "/unitworkdetails/:idProject",
  TreeList = "/treelist/:idProject/:idUnitWork?",
  EditCampaign = "/editcampaign/:idCampaign",
  ManageNeighborhood = "/manageneighborhood",
}

export enum SearchParam {
  Id = "id",
  StartDate = "startDate",
  EndDate = "endDate",
}
