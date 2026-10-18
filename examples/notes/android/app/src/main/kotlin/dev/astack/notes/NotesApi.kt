package dev.astack.notes

import android.util.Log
import java.io.IOException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import notes.core.CoreException
import notes.core.Note
import notes.core.parseNotes
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject

sealed class AppError(message: String) : Exception(message) {
    class Offline : AppError("You're offline.")
    class Server(status: Int) : AppError("The server returned $status.")
    class InvalidResponse : AppError("The server sent notes we couldn't read.")
}

class NotesApi(private val client: OkHttpClient, private val baseUrl: String) {
    suspend fun list(): List<Note> {
        val body = send(Request.Builder().url("$baseUrl/notes").build())
        return withContext(Dispatchers.Default) {
            try {
                parseNotes(body)
            } catch (e: CoreException) {
                throw AppError.InvalidResponse()
            }
        }
    }

    suspend fun add(text: String) {
        val json = JSONObject().put("text", text).toString()
        send(Request.Builder().url("$baseUrl/notes").post(json.toRequestBody(JSON)).build())
    }

    private suspend fun send(request: Request): String = withContext(Dispatchers.IO) {
        try {
            client.newCall(request).execute().use { response ->
                Log.i(TAG, "${request.method} ${request.url.encodedPath} ${response.code}")
                if (!response.isSuccessful) throw AppError.Server(response.code)
                response.body?.string().orEmpty()
            }
        } catch (e: IOException) {
            Log.w(TAG, "${request.method} ${request.url.encodedPath} failed", e)
            throw AppError.Offline()
        }
    }

    private companion object {
        const val TAG = "NotesApi"
        val JSON = "application/json".toMediaType()
    }
}
