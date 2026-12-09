import { SchemaObject } from "ajv";
import { _baseProperties } from "./schema";
import ErrorConstants from "./constants";
import ModelInfoAPI from "../modelInfo";
import OccupationGroupAPI from "../esco/occupationGroup";
import OccupationAPI from "../esco/occupation";
import SkillGroupAPI from "../esco/skillGroup";
import SkillsAPI from "../esco/skill";
import { RegExp_Str_NotEmptyString } from "../regex";

const ErrorSchemaPUT: SchemaObject = {
  $id: "/components/schemas/ErrorSchemaPUT",
  type: "object",
  properties: {
    errorCode: {
      description: "A code that API consumers can use to determine the type of error that occurred on PUT method",
      type: "string",
      enum: Array.from(
        new Set([
          ...Object.values(ErrorConstants.Common.ErrorCodes),
          ...Object.values(ErrorConstants.PUT.ErrorCodes),
          ...Object.values(ModelInfoAPI.ModelInfo.PUT.Enums.Response.Status400.ErrorCodes),
          ...Object.values(ModelInfoAPI.ModelInfo.PUT.Enums.Response.Status404.ErrorCodes),
          ...Object.values(ModelInfoAPI.ModelInfo.PUT.Enums.Response.Status409.ErrorCodes),
          ...Object.values(ModelInfoAPI.ModelInfo.PUT.Enums.Response.Status500.ErrorCodes),
          ...Object.values(OccupationGroupAPI.OccupationGroup.PUT.Errors.Response.Status400.ErrorCodes),
          ...Object.values(OccupationGroupAPI.OccupationGroup.PUT.Errors.Response.Status404.ErrorCodes),
          ...Object.values(OccupationGroupAPI.OccupationGroup.PUT.Errors.Response.Status500.ErrorCodes),
          ...Object.values(OccupationAPI.Occupation.PUT.Errors.Status400.ErrorCodes),
          ...Object.values(OccupationAPI.Occupation.PUT.Errors.Status404.ErrorCodes),
          ...Object.values(OccupationAPI.Occupation.PUT.Errors.Status500.ErrorCodes),
          ...Object.values(SkillGroupAPI.SkillGroup.PUT.Errors.Response.Status400.ErrorCodes),
          ...Object.values(SkillGroupAPI.SkillGroup.PUT.Errors.Response.Status404.ErrorCodes),
          ...Object.values(SkillGroupAPI.SkillGroup.PUT.Errors.Response.Status500.ErrorCodes),
          ...Object.values(SkillsAPI.Skill.PUT.Errors.Status400.ErrorCodes),
          ...Object.values(SkillsAPI.Skill.PUT.Errors.Status404.ErrorCodes),
          ...Object.values(SkillsAPI.Skill.PUT.Errors.Status500.ErrorCodes),
        ])
      ),
      pattern: RegExp_Str_NotEmptyString,
    },
    ...JSON.parse(JSON.stringify(_baseProperties)),
  },
  required: ["errorCode", "message", "details"],
  additionalProperties: false,
};

export default ErrorSchemaPUT;
