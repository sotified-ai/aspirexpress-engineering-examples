# Example code — the same contract, Python side (Pydantic v2)
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class SummariseJobPayload(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)

    job_id: UUID = Field(alias="jobId")
    tenant_id: str = Field(alias="tenantId", min_length=1)
    document_id: str = Field(alias="documentId", min_length=1)
    language: Literal["en", "ar"]


class SummaryResult(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)

    summary: str = Field(min_length=1, max_length=4000)
    key_points: list[str] = Field(alias="keyPoints", min_length=1, max_length=10)
    detected_language: Literal["en", "ar"] = Field(alias="detectedLanguage")
