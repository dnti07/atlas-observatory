FROM python:3.12-slim
WORKDIR /atlas
COPY apps/api/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY apps/api apps/api
COPY apps/web/public/data apps/web/public/data
USER 10001
EXPOSE 8000
CMD ["python","-m","uvicorn","apps.api.main:app","--host","0.0.0.0"]
